-- =====================================================
-- 非遗文创作品展示与电商 数据库初始化脚本
-- 执行: mysql -uroot -p < nfmall.sql
-- 目标环境: Ubuntu 22.04 + MySQL 8（utf8mb4）；脚本文件为 UTF-8 无 BOM
-- =====================================================
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS nf_mall DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nf_mall;

-- 应用专用账号：与 application-prod.yml 的 DB_USER/DB_PASSWORD 默认值一致。
-- 如需改密码，请同时设置虚拟机环境变量 DB_PASSWORD（或 JWT_SECRET 等）。
CREATE USER IF NOT EXISTS 'nfmall'@'localhost' IDENTIFIED BY 'nfmall123';
CREATE USER IF NOT EXISTS 'nfmall'@'127.0.0.1' IDENTIFIED BY 'nfmall123';
GRANT ALL PRIVILEGES ON nf_mall.* TO 'nfmall'@'localhost';
GRANT ALL PRIVILEGES ON nf_mall.* TO 'nfmall'@'127.0.0.1';
FLUSH PRIVILEGES;

-- 分类表
CREATE TABLE IF NOT EXISTS category (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(64)  NOT NULL COMMENT '分类名称',
    icon        VARCHAR(255) DEFAULT NULL COMMENT '图标URL',
    sort        INT          NOT NULL DEFAULT 0 COMMENT '排序',
    create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_sort (sort)
) COMMENT '作品分类';

-- 作品表
CREATE TABLE IF NOT EXISTS item (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT        NOT NULL COMMENT '分类ID',
    name        VARCHAR(128)  NOT NULL COMMENT '作品名称',
    description TEXT COMMENT '作品/非遗工艺介绍',
    price       DECIMAL(10,2) NOT NULL COMMENT '售价',
    stock       INT           NOT NULL DEFAULT 0 COMMENT '库存',
    sales       INT           NOT NULL DEFAULT 0 COMMENT '销量',
    cover_image VARCHAR(255) COMMENT '封面图',
    images      VARCHAR(1024) COMMENT '详情图,逗号分隔',
    status      TINYINT       NOT NULL DEFAULT 1 COMMENT '0下架 1上架',
    version     INT           NOT NULL DEFAULT 0 COMMENT '乐观锁版本号',
    create_time DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_category (category_id),
    KEY idx_status (status)
) COMMENT '非遗文创作品';

-- 用户表
CREATE TABLE IF NOT EXISTS user (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(64)  NOT NULL UNIQUE,
    password    VARCHAR(128) NOT NULL COMMENT 'BCrypt加密',
    nickname    VARCHAR(64)  DEFAULT NULL,
    role        VARCHAR(16)  NOT NULL DEFAULT 'USER' COMMENT 'USER/ADMIN',
    status      TINYINT      NOT NULL DEFAULT 1 COMMENT '1正常 0禁用',
    create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) COMMENT '用户';

-- 订单主表
CREATE TABLE IF NOT EXISTS nf_order (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_no     VARCHAR(32)   NOT NULL UNIQUE COMMENT '订单号',
    user_id      BIGINT        NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL COMMENT '总金额',
    status       TINYINT       NOT NULL DEFAULT 0 COMMENT '0待支付 1已支付 2已取消 3已发货 4已完成',
    receiver     VARCHAR(64)   NOT NULL COMMENT '收货人',
    phone        VARCHAR(20)   NOT NULL,
    address      VARCHAR(255)  NOT NULL COMMENT '收货地址',
    pay_time     DATETIME      DEFAULT NULL,
    create_time  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    update_time  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_user (user_id),
    KEY idx_status (status),
    KEY idx_create_time (create_time)
) COMMENT '订单';

-- 订单明细表
CREATE TABLE IF NOT EXISTS order_item (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id   BIGINT        NOT NULL,
    item_id    BIGINT        NOT NULL,
    item_name  VARCHAR(128)  NOT NULL COMMENT '下单时快照',
    image      VARCHAR(255),
    price      DECIMAL(10,2) NOT NULL COMMENT '成交单价快照',
    quantity   INT           NOT NULL,
    KEY idx_order (order_id)
) COMMENT '订单明细';

-- ============================ 初始数据 ============================
INSERT INTO category (name, sort) VALUES
('剪纸艺术', 1), ('传统刺绣', 2), ('陶瓷紫砂', 3), ('皮影木偶', 4),
('木版年画', 5), ('漆器竹编', 6);

-- 预置账号密码均为 123456（BCrypt 加密，可用项目内 BCryptPasswordEncoder 校验）
INSERT INTO user (username, password, nickname, role) VALUES
('admin', '$2a$10$sm3HUuqLU./4Ozf./8q4UeUMhHk/wDThzGraTgW9HZ6.XPayv3.ke', '管理员', 'ADMIN'),
('zhangsan', '$2a$10$sm3HUuqLU./4Ozf./8q4UeUMhHk/wDThzGraTgW9HZ6.XPayv3.ke', '张三', 'USER');

INSERT INTO item (category_id, name, description, price, stock, cover_image, status) VALUES
(1, '蔚县剪纸·窗花套装', '国家级非遗河北蔚县剪纸，手工点彩染色，迎春窗花六件套。', 68.00, 200, '/upload/cover/jianzhi.jpg', 1),
(1, '扬州剪纸灯·生肖兔', '扬州非遗剪纸与灯笼工艺结合，生肖主题夜灯。', 128.00, 80, '/upload/cover/jianzhi2.jpg', 1),
(2, '苏绣团扇·并蒂莲', '苏州绣娘手绣，真丝底料，并蒂莲寓意吉祥美满。', 398.00, 50, '/upload/cover/suxiu.jpg', 1),
(3, '宜兴紫砂壶·西施壶', '宜兴丁蜀镇原矿紫泥，全手工西施壶 180ml。', 899.00, 30, '/upload/cover/zisha.jpg', 1),
(3, '景德镇青花瓷杯', '景德镇手工拉坯青花品茗杯，釉色温润。', 158.00, 150, '/upload/cover/qinghua.jpg', 1),
(4, '陕西皮影摆件·穆桂英', '华州皮影，牛皮雕刻二十四道工序，收藏级摆件。', 268.00, 60, '/upload/cover/piying.jpg', 1);
