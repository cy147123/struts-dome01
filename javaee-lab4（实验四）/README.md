# 非遗文创作品展示与电商 · 实验四初始 MVP（javaee-lab4）

Java EE 8 课程实验四：AI 辅助编程入门与个人项目正式选题后的初始 MVP。

## 技术栈（严格贴合课程统一基线）

| 层次 | 技术 |
|------|------|
| 规范 | Java EE 8，`javax.servlet.*` / `javax.servlet.jsp.*`，**不使用 `jakarta.*`** |
| 容器 | Apache Tomcat 9（外置 WAR 部署） |
| JDK | JDK 8（maven.compiler.source/target = 8） |
| 构建 | Maven 3.8+，packaging = war |
| 视图 | JSP + JSTL 1.2 / EL（`javax.servlet:jstl:1.2`） |
| 持久层 | 原生 JDBC + PreparedStatement + try-with-resources |
| 数据库 | MySQL 8（`javaee_lab4.cultural_work`） |

> 说明：`F:\IDEA\Java EE\struts-dome01` 的业务域同为「非遗文创作品展示与电商」，
> 但其技术栈为 Spring Boot 2.7.18 + MyBatis-Plus + Spring Security/JWT + Redis，
> 部署目标为 Tomcat 8.5，且无手写 Servlet/JSP/JSTL 视图，不符合实验四的
> Java EE 8 + Tomcat 9 基线。该工程仅作为本次选题来源与 AI 工具截图的打开工程，
> 不作为本 MVP 的代码依据。

## 目录结构

```
javaee-lab4/
├─ pom.xml
├─ README.md
├─ sql/
│  ├─ schema.sql
│  └─ test-data.sql
└─ src/main/
   ├─ java/com/example/
   │  ├─ web/WorkListServlet.java
   │  ├─ web/WorkAddServlet.java
   │  ├─ service/CulturalWorkService.java
   │  ├─ dao/CulturalWorkDao.java
   │  ├─ entity/CulturalWork.java
   │  └─ util/DbUtil.java
   └─ webapp/
      ├─ index.jsp
      ├─ list.jsp
      ├─ add.jsp
      ├─ error.jsp
      └─ WEB-INF/web.xml
```

## 构建与部署

```bash
# 1. 初始化数据库
mysql -uroot -p < sql/schema.sql
mysql -uroot -p < sql/test-data.sql

# 2. 构建 WAR
mvn -B clean package -DskipTests

# 3. 部署：把 target/javaee-lab4.war 复制到 Tomcat 9 的 webapps 目录并启动
#    访问 http://localhost:8080/javaee-lab4/work/list
```

数据库连接账号/口令通过环境变量 `LAB4_DB_USER` / `LAB4_DB_PWD` 提供，
不写死在源码中；未设置时默认 `root` / `root`（仅用于本地开发）。

## 本次 MVP 范围

只实现「文创作品 CulturalWork」一个核心实体的列表查询与新增；
登录、购物车、下单、订单管理留待实验五完成。
