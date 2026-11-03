package com.nfmall.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.nfmall.model.dto.LoginDTO;
import com.nfmall.model.dto.RegisterDTO;
import com.nfmall.model.vo.LoginVO;
import com.nfmall.model.vo.UserVO;

/**
 * 用户服务
 */
public interface UserService {

    LoginVO register(RegisterDTO dto);

    LoginVO login(LoginDTO dto);

    /** 后台用户分页 */
    IPage<UserVO> page(long page, long size);

    /** 后台启用/禁用用户 */
    void changeStatus(Long userId, Integer status);
}
