package com.nfmall.manager;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Redis 通用能力封装：
 * 1. 库存预扣减（Lua 脚本保证原子性，防超卖）
 * 2. 分布式锁（加锁/释放锁 Lua 保证原子性）
 * 3. 订单延迟关单队列（ZSet 实现，代替 MQ 延迟消息）
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class RedisManager {

    private final StringRedisTemplate redisTemplate;

    // ==================== 库存预扣减 ====================

    public static final String STOCK_KEY_PREFIX = "stock:item:";

    /**
     * 预扣库存 Lua 脚本：存在库存且足够则扣减并返回 1；库存不存在 -1；库存不足 -2
     */
    private static final String DEDUCT_STOCK_LUA =
            "local stock = tonumber(redis.call('GET', KEYS[1])) " +
            "if stock == nil then return -1 end " +
            "local qty = tonumber(ARGV[1]) " +
            "if stock < qty then return -2 end " +
            "redis.call('DECRBY', KEYS[1], qty) " +
            "return 1";

    private final DefaultRedisScript<Long> deductStockScript =
            new DefaultRedisScript<>(DEDUCT_STOCK_LUA, Long.class);

    /**
     * 预扣减库存（原子操作）
     *
     * @return true 扣减成功
     */
    public boolean deductStock(Long itemId, int quantity) {
        Long r = redisTemplate.execute(deductStockScript,
                Collections.singletonList(STOCK_KEY_PREFIX + itemId), String.valueOf(quantity));
        return r != null && r == 1L;
    }

    /**
     * 回滚预扣的库存（下单失败/订单取消时调用）
     */
    public void restoreStock(Long itemId, int quantity) {
        redisTemplate.opsForValue().increment(STOCK_KEY_PREFIX + itemId, quantity);
    }

    /**
     * 初始化 Redis 预扣库存（以 DB 库存为准）
     */
    public void initStock(Long itemId, int stock) {
        redisTemplate.opsForValue().set(STOCK_KEY_PREFIX + itemId, String.valueOf(stock));
    }

    /**
     * 查询 Redis 预扣库存
     */
    public Long getStock(Long itemId) {
        String v = redisTemplate.opsForValue().get(STOCK_KEY_PREFIX + itemId);
        return v == null ? null : Long.valueOf(v);
    }

    // ==================== 分布式锁 ====================

    private static final String LOCK_KEY_PREFIX = "lock:";

    private static final String TRY_LOCK_LUA =
            "if redis.call('SET', KEYS[1], ARGV[1], 'NX', 'EX', ARGV[2]) then return 1 else return 0 end";

    /**
     * 释放锁 Lua 脚本：只能释放自己持有的锁
     */
    private static final String UNLOCK_LUA =
            "if redis.call('GET', KEYS[1]) == ARGV[1] then " +
            "    return redis.call('DEL', KEYS[1]) " +
            "else " +
            "    return 0 " +
            "end";

    private final DefaultRedisScript<Long> tryLockScript =
            new DefaultRedisScript<>(TRY_LOCK_LUA, Long.class);
    private final DefaultRedisScript<Long> unlockScript =
            new DefaultRedisScript<>(UNLOCK_LUA, Long.class);

    /**
     * 尝试获取分布式锁
     *
     * @param key            锁业务键（自动加前缀）
     * @param expireSeconds  锁过期时间，防止死锁
     * @return 锁令牌（value），获取失败返回 null
     */
    public String tryLock(String key, long expireSeconds) {
        String token = UUID.randomUUID().toString();
        Long r = redisTemplate.execute(tryLockScript,
                Collections.singletonList(LOCK_KEY_PREFIX + key), token, String.valueOf(expireSeconds));
        return r != null && r == 1L ? token : null;
    }

    /**
     * 释放分布式锁
     */
    public boolean unlock(String key, String token) {
        if (token == null) {
            return false;
        }
        Long r = redisTemplate.execute(unlockScript, Collections.singletonList(LOCK_KEY_PREFIX + key), token);
        return r != null && r > 0;
    }

    // ==================== 订单延迟关单队列（ZSet 模拟 MQ 延迟消息） ====================

    public static final String ORDER_DELAY_KEY = "mq:order:close:delay";

    /**
     * 发送延迟关单消息：score = 到期时间戳
     */
    public void sendOrderCloseDelay(String orderNo, long closeTimeMillis) {
        redisTemplate.opsForZSet().add(ORDER_DELAY_KEY, orderNo, closeTimeMillis);
        log.info("[MQ] 发送延迟关单消息 orderNo={}, closeTime={}", orderNo, closeTimeMillis);
    }

    /**
     * 取消延迟消息（订单已支付时）
     */
    public void removeOrderCloseDelay(String orderNo) {
        redisTemplate.opsForZSet().remove(ORDER_DELAY_KEY, orderNo);
    }

    /**
     * 拉取已到期的关单消息（score 在 [0, now] 区间）
     */
    public java.util.Set<String> popExpiredOrderCloseMessages(long nowMillis) {
        java.util.Set<String> set =
                redisTemplate.opsForZSet().rangeByScore(ORDER_DELAY_KEY, 0, nowMillis);
        if (set != null && !set.isEmpty()) {
            // 先移除再处理，避免重复消费；处理失败由兜底定时任务补偿
            redisTemplate.opsForZSet().remove(ORDER_DELAY_KEY, set.toArray());
        }
        return set;
    }

    // ==================== 通用 ====================

    public void set(String key, String value, Duration timeout) {
        redisTemplate.opsForValue().set(key, value, timeout);
    }

    public String get(String key) {
        return redisTemplate.opsForValue().get(key);
    }

    public void delete(String key) {
        redisTemplate.delete(key);
    }
}
