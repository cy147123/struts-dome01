package com.nfmall.model.vo;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * 用户视图（不含密码）
 */
@Data
public class UserVO {

    private Long id;

    private String username;

    private String nickname;

    private String role;

    private Integer status;

    private LocalDateTime createTime;
}
