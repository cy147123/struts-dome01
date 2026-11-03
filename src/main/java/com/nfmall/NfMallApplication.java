package com.nfmall;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * 非遗文创作品展示与电商 SpringBoot 启动类。
 * 继承 SpringBootServletInitializer：支持两种运行方式——
 * 1. war 包部署到虚拟机中的外置 Tomcat 8（课程部署方案）
 * 2. java -jar nfmall.war 内嵌容器独立运行
 */
@SpringBootApplication
@MapperScan("com.nfmall.mapper")
@EnableScheduling
public class NfMallApplication extends SpringBootServletInitializer {

    public static void main(String[] args) {
        SpringApplication.run(NfMallApplication.class, args);
        System.out.println(">>> 非遗文创商城 NfMall 启动成功");
    }

    /** 外置 Tomcat 部署入口 */
    @Override
    protected SpringApplicationBuilder configure(SpringApplicationBuilder builder) {
        return builder.sources(NfMallApplication.class);
    }
}
