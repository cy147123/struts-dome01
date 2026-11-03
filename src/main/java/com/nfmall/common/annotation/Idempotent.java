package com.nfmall.common.annotation;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * 幂等注解：标注在 Controller 方法上防止重复提交。
 * 请求需携带请求头 X-Idempotent-Token（前端生成的 UUID），同一 token 在有效期内只能提交一次。
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface Idempotent {

    /** 幂等锁过期时间（秒） */
    int expireSeconds() default 60;

    /** 请求头名称 */
    String tokenHeader() default "X-Idempotent-Token";
}
