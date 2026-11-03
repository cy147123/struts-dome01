package com.nfmall;

import com.nfmall.manager.RedisManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * 并发扣减库存单元测试（防超卖验证）。
 * 运行前提：本地 MySQL(nf_mall) 与 Redis 已启动。
 */
@SpringBootTest
class OrderServiceTest {

    private static final Long TEST_ITEM_ID = 9999L;
    private static final int INITIAL_STOCK = 100;

    @Autowired
    private RedisManager redisManager;

    @BeforeEach
    void setUp() {
        // 初始化测试库存
        redisManager.initStock(TEST_ITEM_ID, INITIAL_STOCK);
    }

    @Test
    @DisplayName("单线程：库存充足扣减成功，库存不足扣减失败")
    void testDeductStockBasic() {
        assertTrue(redisManager.deductStock(TEST_ITEM_ID, 10));
        assertEquals(90L, redisManager.getStock(TEST_ITEM_ID));

        // 超出剩余库存 -> 失败
        assertFalse(redisManager.deductStock(TEST_ITEM_ID, 91));

        redisManager.restoreStock(TEST_ITEM_ID, 10);
        assertEquals(100L, redisManager.getStock(TEST_ITEM_ID));
    }

    @Test
    @DisplayName("并发：100 线程各扣 1 件，库存 100 不超卖")
    void testConcurrentDeductStock() throws InterruptedException {
        int threads = 100;
        ExecutorService pool = Executors.newFixedThreadPool(20);
        CountDownLatch latch = new CountDownLatch(threads);
        AtomicInteger success = new AtomicInteger();
        AtomicInteger fail = new AtomicInteger();

        for (int i = 0; i < threads; i++) {
            pool.submit(() -> {
                try {
                    if (redisManager.deductStock(TEST_ITEM_ID, 1)) {
                        success.incrementAndGet();
                    } else {
                        fail.incrementAndGet();
                    }
                } finally {
                    latch.countDown();
                }
            });
        }
        assertTrue(latch.await(30, TimeUnit.SECONDS));
        pool.shutdown();

        // 核心断言：成功 + 失败 = 总请求数，且成功数不会超过初始库存（不超卖）
        assertEquals(threads, success.get() + fail.get());
        assertEquals(INITIAL_STOCK, success.get());
        assertEquals(0L, redisManager.getStock(TEST_ITEM_ID));
    }

    @Test
    @DisplayName("分布式锁：互斥与可重入释放")
    void testDistributedLock() {
        String token = redisManager.tryLock("test:lock", 10);
        assertNotNull(token);
        // 已被占用，再次获取失败
        assertNull(redisManager.tryLock("test:lock", 10));
        // 非 token 释放失败，正确 token 释放成功
        assertFalse(redisManager.unlock("test:lock", "wrong-token"));
        assertTrue(redisManager.unlock("test:lock", token));
        assertNotNull(redisManager.tryLock("test:lock", 10));
    }
}
