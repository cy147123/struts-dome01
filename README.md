# 非遗文创作品展示与电商（NfMall）

Java EE 高级开发课程项目：非遗文创作品的展示、分类、购物车、下单支付与后台管理。

> 部署形态：Windows 宿主机开发打包 → SSH 上传完整工程包 → VMware Ubuntu-Server 22.04（OpenJDK 1.8.0_514 / Maven 3.8.8 / Tomcat 8.5）运行。

> **部署方式入口**：「从 `git clone` 开始、在一台全新 Ubuntu 虚拟机上独立复现」的完整步骤见 [DEPLOY.md](DEPLOY.md)；配置模板、部署后验证脚本与六类故障分支分别见 `deploy/env.example`、`deploy/verify.sh`、`DEPLOY.md` 第 13 节。

## 技术栈

| 层次 | 技术 |
|------|------|
| 课程基线 | Java EE 8 / `javax.servlet.*`、`javax.servlet.jsp.*`、`javax.servlet.http.*`；建议 Tomcat 9、JDK 8 或 11、Maven 3.8+、MySQL 8 |
| 框架 | Spring Boot 2.7.18（JDK 8 兼容最终版，javax API） |
| 打包 | WAR（外置 Tomcat 8 部署，亦可 java -jar 独立运行） |
| ORM | MyBatis-Plus 3.5.3.2（分页插件 + 乐观锁插件） |
| 数据库 | MySQL 8 |
| 缓存 | Redis（Lua 预扣库存、分布式锁、购物车、详情缓存、延迟关单队列） |
| 安全 | Spring Security 5.7 + JWT（无状态，/admin/** 需 ADMIN 角色） |
| 认证 | JJWT 0.11.5 |

> **基线差异如实登记**：项目实际部署在外置 Tomcat 8.5.100（Servlet 3.1，仍属 `javax.*` 命名空间），与课程建议的 Tomcat 9 存在主版本差异；内嵌 Tomcat 依赖为 `provided`，故不与容器冲突。全仓未使用 Tomcat 10+、`jakarta.*` 或 Jakarta EE 9+，也未把项目改造成 Jakarta 版本。详见 [DEPLOY.md 第 15.3 节](DEPLOY.md)。

## 项目结构

```
src/main/java/com/nfmall
├── NfMallApplication.java      # SpringBoot 启动类
├── common                      # 公共模块
│   ├── constant                # OrderStatus, ResultCode
│   ├── exception               # BizException, GlobalExceptionHandler
│   ├── result                  # Result.java 统一响应体
│   ├── annotation              # @Idempotent 幂等注解
│   ├── aspect                  # IdempotentAspect
│   └── utils                   # JwtUtil, RedisUtil, UserContext
├── config                      # 配置类模块
│   ├── MybatisPlusConfig       # 分页插件、乐观锁插件
│   ├── RedisConfig             # Redis 序列化配置
│   ├── WebMvcConfig            # 跨域、上传资源映射
│   ├── SecurityConfig          # Spring Security 权限配置
│   └── JwtAuthenticationFilter # JWT 认证过滤器
├── controller
│   ├── front                   # 前台 API (/api/**)
│   └── admin                   # 后台 API (/admin/**)
├── service / service.impl      # 业务逻辑层
├── manager                     # 通用能力层：RedisManager(防超卖Lua)、MqProducer(延迟关单)、OssManager(上传)
├── task                        # OrderCloseTask 订单自动关单
├── mapper                      # 数据访问层
├── entity                      # 数据库实体（PO）
└── model                       # dto / vo / query
```

## 快速开始（本地开发）

1. 安装并启动 MySQL 8 与 Redis。
2. 执行数据库脚本：`src/main/resources/sql/nfmall.sql`
3. 修改 `application-dev.yml` 中的数据库/Redis 账号密码。
4. 启动：IDEA 直接运行 `NfMallApplication`，或 `mvn spring-boot:run`。
5. 初始账号（密码均为 `123456`）：`admin`（管理员）、`zhangsan`（普通用户）。

## 目标环境与兼容性对照

依据虚拟机配置截图：**Ubuntu 22.04.1**（Linux 5.15.0-198-generic，amd64）、**OpenJDK 1.8.0_514**（`/usr/lib/jvm/java-8-openjdk-amd64/jre`）、**Apache Maven 3.8.8**（`/opt/apache-maven-3.8.8`）、`en_US` + UTF-8；外置 Tomcat 8.5、MySQL 8、Redis 同机部署。截图未给出内存/CPU，按 2~4GB / 2 核的保守配置处理（虚拟机内用 `free -h`、`nproc` 查看）。

| 环境项 | 项目侧对应 | 兼容性处理 |
|--------|------------|------------|
| JDK 8（javax.*） | Spring Boot 2.7.18（支持 JDK 8 的最后一个 Boot 2.x）、`maven.compiler.source/target=1.8` | 不使用 Jakarta/Java 9+ API；`setenv.sh` 显式指定 JDK 8，避免误用系统高版本 java |
| Tomcat 8.5（Servlet 3.1） | WAR + `SpringBootServletInitializer`，内嵌 Tomcat 设为 `provided` | 内嵌 Tomcat 9（Servlet 4.0）jar 不再进入 `WEB-INF/lib`，消除容器冲突；`java -jar` 仍可用 |
| Maven 3.8.8 | 标准 Maven 工程，无 wrapper/私有插件 | 可在虚拟机直接 `mvn -B clean package -DskipTests` 重编译 |
| UTF-8 / en_US | 源码、SQL、脚本统一 UTF-8 无 BOM；SQL 与 JDBC 使用 utf8mb4 | `-Dfile.encoding=UTF-8`；避免中文乱码 |
| 小内存（按 2~4GB 估计） | Hikari 10 连接、Lettuce 池 8 连接、堆 1GB、G1、关闭 SQL 日志 | 均可通过环境变量覆盖（`JVM_XMX`、连接池在 `application-prod.yml`） |

## 针对该环境的改进点及原因

1. **内嵌 Tomcat 改为 `provided`**：原先 war 的 `WEB-INF/lib` 含 `tomcat-embed-core-9.0.83.jar`，与 Tomcat 8.5 自带的 Servlet 3.1 类重复，易触发 `NoSuchMethodError`/启动失败。改为 provided 后 Boot 将其放入 `WEB-INF/lib-provided`，外置部署与 `java -jar` 两种运行方式都保留。
2. **补齐 `commons-pool2`**：原先 `spring.redis.lettuce.pool.max-active` 等配置在没有 `commons-pool2` 时被静默忽略，小内存虚拟机上 Redis 连接不受控；补依赖后连接池限制真正生效。
3. **Lombok 对齐 Boot 2.7.18 管理版本 1.18.30**：保证用虚拟机 JDK 8u514 重新编译时注解处理稳定。
4. **配置全部环境变量化**：`spring.profiles.active`、`JWT_SECRET`、`DB_*`、`REDIS_*`、`UPLOAD_DIR`、`LOG_DIR` 均可覆盖；`setenv.sh` 统一注入 prod 环境所需变量，不再依赖开发机默认值。
5. **数据库可初始化即用**：`nfmall.sql` 增加 `SET NAMES utf8mb4`、utf8mb4 建库、创建 `nfmall/nfmall123` 应用账号并授权（与 `application-prod.yml` 默认值一致）；JDBC URL 改用 `characterEncoding=UTF-8`，消除中文与连接失败隐患。种子账号 BCrypt 哈希已校验与 `123456` 匹配。
6. **脚本修正与加固**：修复 `upload-and-deploy.ps1` 中 `scp` 目标写成 `cy:@IP` 的拼写错误；`deploy.sh` 自动探测 Tomcat 目录、按 `catalina.base` 精确清理进程、预建上传/日志目录；新增 `vm-setup.sh` 一键预检 + 导入 SQL + 安装 setenv + 部署 + 健康检查。所有 `.sh`/`.sql` 统一 LF 行尾（避免 `/bin/bash^M` 错误）。
7. **定时任务容错**：`OrderCloseTask` 捕获 `DataAccessException`，MySQL/Redis 尚未就绪或临时重启时只告警一次（恢复后自动继续），不再每 10 秒打印异常堆栈、刷爆小磁盘。
8. **清理工程包**：删除临时校验脚本 `_check.js` 与测试目录，工程包不含 `.git` / `.idea` / `target`。

## 完整工程包（可上传至虚拟机）

发布物：`dist/nfmall-project.tar.gz`（另有同内容 `.zip`）。目录结构：

```
nfmall-project/
├── README.md                       # 本说明（含结构、部署与运行步骤）
├── pom.xml                         # Maven 3.8.8 / JDK 8 构建配置
├── nfmall.war                      # JDK 8 预编译 war，上传即可部署（无需联网构建）
├── src/
│   ├── main/java/com/nfmall/       # controller/service/manager/mapper/entity/model/config/common/task
│   ├── main/resources/
│   │   ├── application.yml         # 通用配置（环境变量占位符）
│   │   ├── application-dev.yml     # 本地开发（root/root、SQL 日志）
│   │   ├── application-prod.yml    # 虚拟机生产（连接池、日志、无 SQL 打印）
│   │   ├── mapper/                 # MyBatis XML
│   │   ├── sql/                    # nfmall.sql（初始化）、reset-data.sql（重置）
│   │   ├── static/                 # 商城前台 / 控制台 / 登录页（HTML/CSS/JS，离线可用）
│   │   └── upload/                 # 内置商品图（cover/ detail/ scene/，随 war 打包）
│   └── test/java/                  # OrderServiceTest（需本地 MySQL/Redis）
└── deploy/
    ├── vm-setup.sh                 # 虚拟机一键初始化（推荐入口）
    ├── deploy.sh                   # 备份 → 停启 Tomcat → 健康检查（保留最近 5 个备份）
    ├── setenv.sh                   # Tomcat 的 JDK8 / JVM / prod / 目录参数
    └── upload-and-deploy.ps1       # Windows 宿主机辅助：打包 → scp → ssh
```

> 包内**不含** `.git`、`.idea`、`target`、临时校验脚本；war 已由本地 JDK 8（1.8.0_504）编译，字节码为 Java 8，可直接运行于 JDK 8u514。

## 上传后的部署与运行步骤

### 1. 上传并解压（宿主机 PowerShell）

```powershell
scp dist\nfmall-project.tar.gz cy@192.168.182.129:~/
ssh cy@192.168.182.129 "tar -xzf ~/nfmall-project.tar.gz && cd ~/nfmall-project && chmod +x deploy/*.sh"
```

> `tar.gz` 由 Windows 打包不保留可执行位，解压后**必须** `chmod +x deploy/*.sh`（`vm-setup.sh` 内部也会再执行一次）。

### 2. 一次性前置服务（虚拟机）

```bash
java -version                       # 应为 1.8.0_514
mvn -v                              # 应为 3.8.8（可选，仅源码重编译需要）
sudo apt install -y mysql-server redis-server curl
sudo systemctl enable --now mysql redis-server
# 确认 Tomcat 8.5 目录，例如 /home/cy/apache-tomcat-8.5.100
ls $HOME/apache-tomcat-8.5.100/bin/catalina.sh
```

### 3. 一键初始化并启动（推荐）

```bash
cd ~/nfmall-project
TOMCAT_HOME=/home/cy/apache-tomcat-8.5.100 APP_PORT=8081 bash deploy/vm-setup.sh
```

该脚本依次完成：环境预检（Java/Maven/OS/内存/CPU）→ 数据库初始化（**仅当 `nf_mall` 无表时导入，避免重复数据**）→ Redis 连通性检查 → 安装 `setenv.sh` 到 Tomcat `bin/` → 备份旧版、部署 war、健康检查。若 MySQL root 设置了密码，用 `DB_ADMIN_USER`/`DB_ADMIN_PASSWORD` 传入；需要重置数据用 `bash deploy/vm-setup.sh --reset`。

### 4. 仅更新 war 的快捷路径

```bash
scp nfmall.war cy@192.168.182.129:/tmp/nfmall.war
ssh cy@192.168.182.129 "cd ~/nfmall-project && TOMCAT_HOME=/home/cy/apache-tomcat-8.5.100 APP_PORT=8081 bash deploy/deploy.sh /tmp/nfmall.war"
```

### 5. 在虚拟机上重新编译（可选，需可访问 Maven 仓库或已有 `~/.m2` 缓存）

```bash
export JAVA_HOME=/usr/lib/jvm/java-8-openjdk-amd64
cd ~/nfmall-project && mvn -B clean package -DskipTests
# 产物 target/nfmall.war，再执行第 4 步
```

### 6. 验证与回滚

```bash
curl -fsS http://127.0.0.1:8081/nfmall/api/categories   # 返回 JSON 即启动成功
tail -100 /home/cy/apache-tomcat-8.5.100/logs/catalina.out
# 回滚：
cp /home/cy/apache-tomcat-8.5.100/backup/nfmall-<时间戳>.war /home/cy/apache-tomcat-8.5.100/webapps/nfmall.war
```

浏览器访问 `http://192.168.182.129:8081/nfmall/`，`admin/123456` 进后台、`zhangsan/123456` 逛商城。

> **端口说明**：外置 Tomcat 部署时 `server.port` 无效，端口由 `conf/server.xml` 的 `<Connector port="..."/>` 决定；改端口后同步 `APP_PORT`。
> **常见问题**：接口 500 → 查 MySQL `nfmall` 账号与 Redis；中文乱码 → 确认 SQL 以 utf8mb4 导入且 `setenv.sh` 已安装；图片 404 → 确认 war 内置 `upload/` 与 `/upload/**` 映射；启动报 Servlet 相关错误 → 确认使用的是本工程包生成的 war（内嵌 Tomcat 已 provided）。

## 主要接口

### 前台 /api
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 注册 |
| POST | /api/auth/login | 登录（返回 JWT） |
| GET  | /api/items | 作品分页（categoryId/keyword/page/size） |
| GET  | /api/items/{id} | 作品详情（Redis 缓存） |
| GET  | /api/categories | 分类列表 |
| GET/POST/PUT/DELETE | /api/cart | 购物车（需登录） |
| POST | /api/orders | 下单（@Idempotent 幂等，Redis 预扣库存） |
| GET  | /api/orders | 我的订单 |
| POST | /api/orders/{orderNo}/cancel | 取消订单 |
| POST | /api/pay/{orderNo} | 模拟支付 |

### 后台 /admin（需 ADMIN 角色）
| 方法 | 路径 | 说明 |
|------|------|------|
| POST/PUT/DELETE | /admin/items | 作品增删改 |
| POST | /admin/items/upload | 图片上传 |
| GET | /admin/orders | 订单分页 |
| POST | /admin/orders/{id}/ship | 发货 |
| GET | /admin/users | 用户分页 |
| PUT | /admin/users/{id}/status | 启用/禁用用户 |

## 核心设计（亮点）

1. **防超卖**：Redis Lua 脚本原子预扣库存（第一道防线） + 数据库条件更新 `stock >= quantity`（第二道防线），失败时自动回滚 Redis。
2. **分布式锁**：加锁/释放锁均用 Lua 保证原子性，只能释放自己持有的锁。
3. **延迟关单**：下单后发送延迟消息（Redis ZSet 模拟 MQ），15 分钟未支付自动取消并回补双端库存；另有数据库兜底扫描任务。
4. **幂等防重**：`@Idempotent` 注解 + Redis SETNX，防止订单重复提交。
5. **统一响应/异常**：`Result<T>` + `@RestControllerAdvice` 全局异常。

## 前端界面（内置静态页面）

无需额外部署前端工程，war 包自带页面（纯原生 HTML/CSS/JS，无 CDN 依赖，离线可用）。
视觉规范移植自设计稿「拾遗 SHIYI」：宣纸 / 墨 / 靛青 / 朱砂，宋体标题 + 细线分割 + 印章与回纹装饰。

| 页面 | 地址 | 说明 |
|------|------|------|
| 登录/注册 | `/nfmall/index.html` | 纸感双栏，登录成功写入 JWT；ADMIN → 控制台，USER → 商城 |
| 商城前台 | `/nfmall/shop.html` | 首页 / 甄选 / 商品详情 / 购物袋 / 结算 / 非遗志 / 匠人档案（hash 路由） |
| 管理控制台 | `/nfmall/app.html` | 侧边菜单栏 + 顶部导航栏 + 主内容区 |

商城前台的页面与路径：

| hash 路由 | 页面 |
|-----------|------|
| `#/` | 首页（hero、屏风式品类条、本季甄选、非遗志故事带、匠人档案、服务保障） |
| `#/shop?cat=&q=` | 甄选列表（门类/产地/价格筛选、搜索、排序、加载更多） |
| `#/product/:id` | 商品详情（画廊、元信息、规格/包装、数量、非遗档案手风琴、工艺溯源、同类技艺） |
| `#/cart` · `#/checkout` · `#/success` | 购物袋（优惠码 SHIYI50 演示）/ 结算（内联校验）/ 下单成功 |
| `#/culture` · `#/craft` | 非遗志 · 匠人档案 |

样式系统文件（`src/main/resources/static/css/`）：

| 文件 | 职责 |
|------|------|
| `shiyi.css` | 设计令牌（色彩/字体/间距/断点）+ 商城组件 |
| `patterns.css` | 非遗视觉层：回纹、印章、题签、卷轴、屏风、册页 |
| `shop.css` / `console.css` / `login.css` | 各入口的少量增补样式 |

- **普通用户菜单**：概览、作品浏览、分类导航、我的购物车、我的订单
- **管理员菜单**：经营概览、作品管理（增删改/上下架）、订单管理（发货）、用户管理（启用/禁用）+ 前台视角入口
- 六件种子作品均自带与商品信息相符的实拍风封面（打包在 war 内 `WEB-INF/classes/upload/cover/`，`/upload/**` 磁盘目录优先、classpath 兜底）；后台上传的新封面写入 `UPLOAD_DIR` 磁盘目录后自动生效
- 详情页画廊的「制作现场 / 工坊」为按门类内置的场景图（`upload/scene/`），「细节 · 局部」为每件商品的特写图（`upload/detail/`，按封面文件名自动对应）；任一图片缺失时自动回退为程序化纹样

## 单元测试

`src/test/java/com/nfmall/OrderServiceTest.java` —— 并发扣减库存防超卖验证（需本地 MySQL/Redis 已启动）：

```
mvn test -Dtest=OrderServiceTest
```

## 配对部署验证（实验六 / 实验七）

本课程配对搭档为**董开程**（学号 24110741110，24 软工 2 班），其项目为「奶茶店点单与会员积分」，Public 仓库 <https://github.com/dkc0dkc/struts-dkc.git>（默认分支 `main`，Struts2 2.5.33 + H2 2.2.224 + JDK 8）。2026-12-02 对该仓库做线上只读核查：68 个文件、9 次提交（最新 `5af0a52`），根目录**没有 `DEPLOY.md`、`README.md`、`deploy/` 或 `Dockerfile`**；8 份上传的实验报告 docx 中，实验六与实验七两份为示例占位稿，与真实仓库不符。

| 方向 | 结果 | 证据状态 |
|---|---|---|
| A 我部署搭档项目 | 本人环境的部署实证来自练习对象 `struts-dome01`（本仓库），非 IDE 访问返回 200；对 `struts-dkc` 仅完成线上只读核查与本机源码构建（`mvn -B clean package -DskipTests` → `tea-shop.war`，BUILD SUCCESS），**尚未实机部署**。 | 实验六报告 1.4 节、表 1-1、代码 1-1、图 9 |
| B 搭档部署我的项目 | **未成功（证据未成立）**：搭档仓库上传的实验六 / 七报告使用 `partner-x`、`campus-book-exchange`、Docker Compose、Issue #12 等示例占位，且自注「示例稿按实际修改」，不能作为方向 B 证据。 | 实验七报告 1.2 节、表 1、表 2 P5、图 9 |

方向 B 待补三类证据：① 搭档在其环境访问 `http://<VM_IP>:8081/nfmall/index.html` 的截图（地址栏 URL 可见）；② 本仓库的 issue 链接或搭档签名确认；③ 双方沟通记录。补齐后本节与实验七报告表 1 同步更新；本报告不虚构搭档信息，也不把示例稿中的「成功」结论计入双向部署确认。
