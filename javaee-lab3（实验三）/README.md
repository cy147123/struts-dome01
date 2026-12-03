# javaee-lab3 — 实验三 会话、过滤器、JSTL 与分层重构

在 `javaee-lab2`（非遗文创商品信息管理）基础上完成会话、过滤器、JSTL/EL 与分层重构；**Java EE 8（`javax.*`）+ Tomcat 9 + JDK 8**，不使用 `jakarta.*`。

## 技术基线

| 项 | 值 |
|---|---|
| 构建 | Maven 3.8+，`packaging = war` |
| Servlet API | `javax.servlet-api 4.0.1`，`provided` |
| JSTL | `javax.servlet:jstl:1.2`，随 WAR 发布（Tomcat 9 不自带） |
| 数据库 | MySQL 8，库 `javaee_lab3`，表 `cultural_product` |
| 驱动 | `mysql-connector-java 8.0.33`，默认 compile |
| 产物 | `target/javaee-lab3.war` |

## 新增/改动

- `web/LoginServlet.java`（`POST /login`）：固定账号 `admin/123456`，成功后写 `HttpSession.loginUser`，30 分钟超时，重定向到 `/secure/list`。
- `web/LogoutServlet.java`（`GET /logout`）：`session.invalidate()`，重定向 `login.jsp?logout=1`。
- `filter/EncodingFilter.java`：覆盖 `/*`，统一 UTF-8；`filter-mapping` 写在最前。
- `filter/AuthFilter.java`：覆盖 `/secure/*`，白名单或已登录才放行，否则重定向 `login.jsp?need=login`。
- `secure/list.jsp`、`secure/add.jsp`：用 JSTL/EL 改造循环、条件与取值转义；`c:out` 默认转义，`fmt:formatNumber` 处理价格。
- `dao/ProductDao.java`：抽取 `mapRow(ResultSet)`，查询与新增字段映射统一；连接仍由 `DbUtil` 统一提供。
- `refactor-before/`：保留实验二原始 `list.jsp`、`add.jsp`、`ProductDao.java`，供报告做前后对比。

过滤器链顺序由 `WEB-INF/web.xml` 中 `filter-mapping` 的出现顺序决定：先 `encodingFilter`（`/*`），后 `authFilter`（`/secure/*`）。受保护资源统一放在 `/secure/*`，Servlet 映射为 `/secure/list`、`/secure/add`。

## 构建

```bash
mvn -B clean package -DskipTests
# 产物 target/javaee-lab3.war
```

数据库初始化：`sql/schema.sql`、`sql/test-data.sql`；密码通过环境变量 `DB_PASSWORD` 注入（不写死源码）。部署到 Tomcat 9 后访问 `http://localhost:8080/javaee-lab3/login.jsp`。

## 报告对应

| 报告代码 | 工程文件 |
|---|---|
| 代码 1/2 | `web/LoginServlet.java`、`web/LogoutServlet.java` |
| 代码 3/4 | `filter/EncodingFilter.java`、`filter/AuthFilter.java` |
| 代码 5 | `WEB-INF/web.xml` 的 filter 声明段 |
| 代码 6 | `pom.xml` 的 jstl 依赖 + `secure/list.jsp` 的 taglib 声明 |
| 代码 7/9/11 | `refactor-before/list.jsp`（实验二脚本片段写法） |
| 代码 8/10/12 | `secure/list.jsp` |
| 代码 13 | `refactor-before/ProductDao.java` 的字段映射段 |
| 代码 14 | `dao/ProductDao.java` 的 `findAll()` + `mapRow()` |
