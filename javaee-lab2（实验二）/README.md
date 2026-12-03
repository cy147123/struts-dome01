# javaee-lab2 — 实验二 JSP/Servlet MVC 与 JDBC CRUD 实践

非遗文创商品信息管理：一个核心实体 `cultural_product` 的**列表查询 + 新增**，标准 Java EE 8 手工分层实现。

## 技术基线

| 项 | 值 |
|---|---|
| JDK | 8（`maven.compiler.source/target = 8`） |
| 构建 | Maven 3.8+，`packaging = war` |
| 容器 | Tomcat 9（`javax.servlet.*`，**不使用 jakarta.***） |
| Servlet API | `javax.servlet-api 4.0.1`，scope `provided`（由容器提供） |
| 数据库 | MySQL 8，库 `javaee_lab2`，表 `cultural_product` |
| JDBC 驱动 | `mysql-connector-java 8.0.33`，**默认 compile**（不能写 provided，否则运行期 `WEB-INF/lib` 无驱动，访问 `/product/list` 报 500） |
| 打包产物 | `target/javaee-lab2.war` |

## 目录结构

```
javaee-lab2/
├─ pom.xml
├─ README.md
├─ sql/
│  ├─ schema.sql          # 建库建表 DDL（报告代码 3）
│  └─ test-data.sql       # 4 组测试数据（报告代码 4）
└─ src/main/
   ├─ java/com/example/
   │  ├─ web/ProductListServlet.java    # GET  /product/list
   │  ├─ web/ProductAddServlet.java     # POST /product/add
   │  ├─ service/ProductService.java    # 业务校验
   │  ├─ dao/ProductDao.java            # JDBC PreparedStatement
   │  ├─ entity/CulturalProduct.java    # 核心实体
   │  └─ util/DbUtil.java               # 连接获取、驱动加载
   └─ webapp/
      ├─ index.jsp        # 重定向到列表
      ├─ list.jsp         # 列表视图（报告代码 11）
      ├─ add.jsp          # 新增表单
      ├─ error.jsp        # 错误页
      └─ WEB-INF/web.xml
```

`src/main/java`、`src/main/webapp` 的 11 个文件与实验二报告「代码 2 实验工程目录结构」逐一对应；`sql/` 为 DDL 与测试数据的落盘位置。

## 与实验二报告代码的对应

| 报告代码 | 工程文件 |
|---|---|
| 代码 1 分层调用链 | 两个 Servlet + Service + Dao + list.jsp 的实际调用路径 |
| 代码 2 工程目录 | 本工程 `src/main/` 结构 |
| 代码 3 DDL | `sql/schema.sql` |
| 代码 4 测试数据 | `sql/test-data.sql` |
| 代码 5 pom 依赖 | `pom.xml` 的 mysql-connector-java 依赖块 |
| 代码 6 DbUtil | `src/main/java/com/example/util/DbUtil.java` |
| 代码 7 CulturalProduct | `.../entity/CulturalProduct.java`（报告为节选，工程文件补齐 getter/setter） |
| 代码 8 ProductDao | `.../dao/ProductDao.java` |
| 代码 9 ProductService | `.../service/ProductService.java` |
| 代码 10 两个 Servlet | `.../web/ProductListServlet.java`、`ProductAddServlet.java`（报告为节选，工程文件补 package/import） |
| 代码 11 list.jsp | `src/main/webapp/list.jsp` |

`add.jsp`、`error.jsp`、`index.jsp`、`WEB-INF/web.xml` 为工程可运行所需、报告目录清单中已列出但未展开代码的文件。

## 构建与部署

```bash
# 1. 初始化数据库（MySQL 8，客户端连接字符集 utf8mb4）
mysql -uroot -p < sql/schema.sql
mysql -uroot -p javaee_lab2 < sql/test-data.sql

# 2. 设置数据库密码（DbUtil 从环境变量读取，不写死在源码里）
#    Windows PowerShell:  $env:DB_PASSWORD="你的密码"
#    Linux / macOS:       export DB_PASSWORD="你的密码"
#    Tomcat 需在 setenv.bat / setenv.sh 中注入同一变量

# 3. 构建
mvn -B clean package -DskipTests
# 产物：target/javaee-lab2.war

# 4. 部署到 Tomcat 9 的 webapps/ 后访问
#    http://localhost:8080/javaee-lab2/product/list
#    http://localhost:8080/javaee-lab2/add.jsp
```

`DbUtil` 默认以 `root` 连接本机 `localhost:3306/javaee_lab2`，连接串带 `useUnicode=true&characterEncoding=UTF-8`、`serverTimezone=Asia/Shanghai`、`allowPublicKeyRetrieval=true`。

## 分层与 JDBC 要点

- 调用链：浏览器 → `ProductListServlet` → `ProductService.listAll()` → `ProductDao.findAll()` → MySQL → `List<CulturalProduct>` 放入 request 域 → `list.jsp` 渲染；新增走 `ProductAddServlet`（先 `setCharacterEncoding("UTF-8")` 再取参）→ `ProductService.add()` → `ProductDao.insert()` → `sendRedirect` 回列表。
- `ProductDao` 两个方法均用 `try-with-resources` 同时关闭 `Connection`、`PreparedStatement`、`ResultSet`；查询用 `SELECT id, name, category, price, stock, create_time`，插入用 `?` 占位符 + `setString/setBigDecimal/setInt` 绑定参数。
- `ProductService.add()` 手工校验三条：名称非空、价格非负、库存非负，并在落库前 `trim()` 名称。
- `list.jsp` 使用 JSP 脚本片段与 `<%= %>` 输出（实验要求允许少量脚本片段）；后续改进方向见报告表 7：改用 JSTL/EL + Servlet 预置数据，视图层不再做类型强转与 Java 代码。

## 两次典型问题（对应报告第 7 节）

1. **JDBC 驱动加载失败**：`mysql-connector-java` 被误设成 `provided`，WAR 的 `WEB-INF/lib` 无驱动 → `/product/list` 返回 500、`ClassNotFoundException: com.mysql.cj.jdbc.Driver`。用 `jar tf target/javaee-lab2.war | grep mysql` 核对后改回默认 compile。
2. **POST 中文乱码**：表单中文入库变乱码，原因是 `setCharacterEncoding("UTF-8")` 写在 `getParameter()` 之后。必须在任何取参之前调用；同时库表使用 `utf8mb4`、JSP 声明 `charset=UTF-8`。
