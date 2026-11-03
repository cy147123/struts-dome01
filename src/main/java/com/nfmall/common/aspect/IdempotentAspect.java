package com.nfmall.common.aspect;

import com.nfmall.common.annotation.Idempotent;
import com.nfmall.common.constant.ResultCode;
import com.nfmall.common.exception.BizException;
import com.nfmall.common.utils.UserContext;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.Duration;
import java.util.Objects;

/**
 * 幂等切面：基于 Redis SETNX 实现，同一用户 + 同一 token 有效期内仅允许提交一次
 */
@Aspect
@Component
@RequiredArgsConstructor
public class IdempotentAspect {

    private static final String KEY_PREFIX = "idempotent:";

    private final StringRedisTemplate stringRedisTemplate;

    @Around("@annotation(idempotent)")
    public Object around(ProceedingJoinPoint joinPoint, Idempotent idempotent) throws Throwable {
        ServletRequestAttributes attributes =
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attributes == null) {
            return joinPoint.proceed();
        }
        String token = attributes.getRequest().getHeader(idempotent.tokenHeader());
        Long userId = UserContext.getUserId();
        if (token == null || token.trim().isEmpty() || userId == null) {
            // 未携带 token 则不做幂等拦截
            return joinPoint.proceed();
        }
        String key = KEY_PREFIX + userId + ":" + token;
        Boolean ok = stringRedisTemplate.opsForValue()
                .setIfAbsent(key, "1", Duration.ofSeconds(idempotent.expireSeconds()));
        if (!Boolean.TRUE.equals(ok)) {
            throw new BizException(ResultCode.REPEAT_SUBMIT);
        }
        return joinPoint.proceed();
    }
}
