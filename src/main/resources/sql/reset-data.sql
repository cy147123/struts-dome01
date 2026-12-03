-- =====================================================
-- 数据重置脚本：清空所有表并重新写入初始数据
-- 适用场景：初始化脚本被执行多次导致数据重复 / 预置账号密码哈希错误
-- 执行: mysql -unfmall -p nf_mall < reset-data.sql
-- 重置后账号：admin / 123456（ADMIN），zhangsan / 123456（USER）
-- 注意：脚本为 UTF-8 无 BOM，导入前请确认客户端连接字符集为 utf8mb4
-- =====================================================
SET NAMES utf8mb4;
USE nf_mall;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE order_item;
TRUNCATE TABLE nf_order;
TRUNCATE TABLE item;
TRUNCATE TABLE category;
TRUNCATE TABLE user;
SET FOREIGN_KEY_CHECKS = 1;

-- 分类
INSERT INTO category (name, sort) VALUES
('剪纸艺术', 1), ('传统刺绣', 2), ('陶瓷紫砂', 3), ('皮影木偶', 4),
('木版年画', 5), ('漆器竹编', 6);

-- 用户（密码均为 123456）
INSERT INTO user (username, password, nickname, role) VALUES
('admin', '$2a$10$sm3HUuqLU./4Ozf./8q4UeUMhHk/wDThzGraTgW9HZ6.XPayv3.ke', '管理员', 'ADMIN'),
('zhangsan', '$2a$10$sm3HUuqLU./4Ozf./8q4UeUMhHk/wDThzGraTgW9HZ6.XPayv3.ke', '张三', 'USER');

-- 作品
INSERT INTO item (category_id, name, description, price, stock, cover_image, status) VALUES
(1, '蔚县剪纸·窗花套装', '国家级非遗河北蔚县剪纸，手工点彩染色，迎春窗花六件套。', 68.00, 200, '/upload/cover/jianzhi.jpg', 1),
(1, '扬州剪纸灯·生肖兔', '扬州非遗剪纸与灯笼工艺结合，生肖主题夜灯。', 128.00, 80, '/upload/cover/jianzhi2.jpg', 1),
(2, '苏绣团扇·并蒂莲', '苏州绣娘手绣，真丝底料，并蒂莲寓意吉祥美满。', 398.00, 50, '/upload/cover/suxiu.jpg', 1),
(3, '宜兴紫砂壶·西施壶', '宜兴丁蜀镇原矿紫泥，全手工西施壶 180ml。', 899.00, 30, '/upload/cover/zisha.jpg', 1),
(3, '景德镇青花瓷杯', '景德镇手工拉坯青花品茗杯，釉色温润。', 158.00, 150, '/upload/cover/qinghua.jpg', 1),
(4, '陕西皮影摆件·穆桂英', '华州皮影，牛皮雕刻二十四道工序，收藏级摆件。', 268.00, 60, '/upload/cover/piying.jpg', 1);
