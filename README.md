# 非遗文创作品展示与电商（NfMall）

Java EE 高级开发课程项目：非遗文创作品的展示、分类、购物车、下单支付与后台管理。

> 部署形态：Windows 宿主机 IDEA 开发打包 → SSH 上传 → VMware Ubuntu-Server 22.04（Tomcat 8 + JDK 8）运行。

## 技术栈

| 层次 | 技术 |
|------|------|
| 框架 | Spring Boot 2.7.18（JDK 8 兼容最终版，javax API） |
| 打包 | WAR（外置 Tomcat 8 部署，亦可 java -jar 独立运行） |
| ORM | MyBatis-Plus 3.5.3.2（分页插件 + 乐观锁插件） |
| 数据库 | MySQL 8 |
| 缓存 | Redis（Lua 预扣库存、分布式锁、购物车、详情缓存、延迟关单队列） |
| 安全 | Spring Security 5.7 + JWT（无状态，/admin/** 需 ADMIN 角色） |
| 认证 | JJWT 0.11.5 |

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

## 部署到 Ubuntu-Server 虚拟机（Tomcat 8 + JDK 8）

虚拟机环境：VMware Workstation，NAT 模式，IP `192.168.100.137`，4GB 内存 / 2 核。

### 1. 虚拟机端准备（一次性）

```bash
# 确认 JDK 8
java -version
# MySQL / Redis 与安全初始化
sudo mysql -uroot -p < nfmall.sql        # 上传 sql 脚本后导入
sudo apt install redis-server -y
# Tomcat JVM 内存优化（4GB 虚拟机）：把 deploy/setenv.sh 复制到 Tomcat bin 目录
sudo cp deploy/setenv.sh /opt/tomcat8/bin/setenv.sh && sudo chmod +x /opt/tomcat8/bin/setenv.sh
# 创建上传目录与日志目录
sudo mkdir -p /var/nfmall/upload /var/log/nfmall
```

### 2. 部署脚本（deploy/ 目录）

| 文件 | 运行位置 | 作用 |
|------|----------|------|
| `upload-and-deploy.ps1` | Windows 宿主机 | mvn 打包 → scp 上传 war → ssh 触发远程部署 |
| `deploy.sh` | 虚拟机 | 备份旧版 → 停启 Tomcat → 健康检查（保留最近 5 个备份，可回滚） |
| `setenv.sh` | 虚拟机 | Tomcat JVM 参数：堆 1GB、G1、prod 配置、上传目录 |

### 3. 一键部署

```powershell
# 宿主机 PowerShell（先配置 ssh/scp 免密：ssh-copy-id ubuntu-server@192.168.100.137）
cd "f:/IDEA/Java EE/struts-dome01"
powershell -File deploy\upload-and-deploy.ps1
# 或手动两步：
scp target\nfmall.war ubuntu-server@192.168.100.137:/tmp/nfmall.war
ssh ubuntu-server@192.168.100.137 "sudo bash /tmp/deploy.sh /tmp/nfmall.war"
```

部署成功后访问：`http://<虚拟机IP>:<Tomcat端口>/nfmall`，例如：
`http://192.168.182.129:8081/nfmall/api/items`

> **端口说明**：外置 Tomcat 部署时 `server.port` 无效，端口由 `conf/server.xml` 中 `<Connector port="..."/>` 决定。
> 8080 被占用时改为 8081 并重启 Tomcat；同时把 `deploy.sh` 的 `APP_PORT`、`upload-and-deploy.ps1` 的 `$AppPort` 改成一致即可。

### 4. 回滚

```bash
ls /opt/tomcat8/backup/
cp /opt/tomcat8/backup/nfmall-<时间戳>.war /opt/tomcat8/webapps/nfmall.war
/opt/tomcat8/bin/shutdown.sh && /opt/tomcat8/bin/startup.sh
```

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
