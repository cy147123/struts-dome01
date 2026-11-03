package com.nfmall.common.exception;

import com.nfmall.common.constant.ResultCode;
import lombok.Getter;

/**
 * 业务异常
 */
@Getter
public class BizException extends RuntimeException {

    private final Integer code;

    public BizException(String message) {
        this(ResultCode.FAIL.getCode(), message);
    }

    public BizException(ResultCode resultCode) {
        this(resultCode.getCode(), resultCode.getMessage());
    }

    public BizException(Integer code, String message) {
        super(message);
        this.code = code;
    }
}
