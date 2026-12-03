CREATE DATABASE IF NOT EXISTS javaee_lab4
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE javaee_lab4;

CREATE TABLE cultural_work (
  id          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  title       VARCHAR(60)   NOT NULL                COMMENT '作品名称',
  category    VARCHAR(30)   NOT NULL                COMMENT '非遗类别',
  artisan     VARCHAR(40)   NOT NULL DEFAULT ''     COMMENT '传承人/作者',
  price       DECIMAL(10,2) NOT NULL                COMMENT '单价（元）',
  stock       INT           NOT NULL DEFAULT 0      COMMENT '库存',
  create_time DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='非遗文创作品';
