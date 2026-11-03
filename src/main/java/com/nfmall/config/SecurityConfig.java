package com.nfmall.config;

import com.nfmall.common.constant.ResultCode;
import com.nfmall.common.result.Result;
import com.nfmall.common.utils.JacksonUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import javax.servlet.http.HttpServletResponse;

/**
 * Spring Security 5.7 配置（Boot 2.7）：无状态 JWT 认证，
 * /admin/** 需要 ADMIN 角色，其余接口公开（前台接口自行校验登录）
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // 静态资源与上传文件放行
                        .antMatchers("/upload/**", "/error").permitAll()
                        // 后台接口需要 ADMIN 角色
                        .antMatchers("/admin/**").hasRole("ADMIN")
                        // 其余接口放行（业务层通过 UserContext 校验登录）
                        .anyRequest().permitAll())
                .exceptionHandling(handler -> handler
                        // 未认证 / 无权限时返回统一 JSON
                        .authenticationEntryPoint((request, response, e) ->
                                writeJson(response, ResultCode.UNAUTHORIZED))
                        .accessDeniedHandler((request, response, e) ->
                                writeJson(response, ResultCode.FORBIDDEN)))
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    private void writeJson(HttpServletResponse response, ResultCode resultCode) throws java.io.IOException {
        response.setStatus(200);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(JacksonUtil.toJson(Result.fail(resultCode)));
    }
}
