package com.nfmall.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * 用户
 */
@Data
@TableName("user")
public class User {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String username;

    /** BCrypt 加密密码 */
    private String password;

    private String nickname;

    /** USER / ADMIN */
    private String role;

    /** 1正常 0禁用 */
    private Integer status;

    private LocalDateTime createTime;
}
