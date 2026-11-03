package com.nfmall.common.utils;

import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * Jackson 静态工具（Security 过滤器中输出 JSON 用）
 */
public class JacksonUtil {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private JacksonUtil() {
    }

    public static String toJson(Object obj) {
        try {
            return MAPPER.writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }
}
