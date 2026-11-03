package com.nfmall.model.vo;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LoginVO {

    private Long userId;

    private String username;

    private String nickname;

    private String role;

    /** JWT token，后续请求放入 Authorization: Bearer {token} */
    private String token;
}
