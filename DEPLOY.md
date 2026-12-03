# DEPLOY.md — 非遗文创作品展示与电商（NfMall）部署说明

> 适用读者：没有参与本项目开发的同学 / 教师。照抄本文命令即可在**一台全新的 Ubuntu 22.04 虚拟机**上从零完成部署并验证。
> 部署形态：Windows 宿主机打包 → SSH 上传工程包 → Ubuntu Server 虚拟机中的**外置 Tomcat**运行 WAR（脱离 IDEA，非 `java -jar`）。
> 本文所有路径、命令、端口均与仓库中 `pom.xml`、`deploy/*.sh`、`src/main/resources/application-*.yml`、`src/main/resources/sql/nfmall.sql` 一致。

---

## 1. 环境前提

| 项 | 版本 / 值 | 说明 |
|---|---|---|
| 宿主机 | Windows 10/11 + PowerShell + OpenSSH 客户端 | 用于打包与上传，不需要装 IDEA |
| 目标机 | Ubuntu Server 22.04.1（Linux 5.15，amd64），2~4 GB 内存 / 2 核 | 本例 IP `192.168.182.129`，SSH 用户 `cy` |
| JDK | OpenJDK 1.8.0_514（`/usr/lib/jvm/java-8-openjdk-amd64`） | 项目 `maven.compiler.source/target=1.8` |
| Maven | 3.8.8（`/opt/apache-maven-3.8.8`） | 仅"在虚拟机重编译"时需要；用包内预编译 WAR 可跳过 |
| Servlet 容器 | 外置 Apache Tomcat 8.5（本例 `/home/cy/apache-tomcat-8.5.100`） | 端口由 `conf/server.xml` 的 `<Connector port="8081"/>` 决定 |
| 数据库 | MySQL 8（`utf8mb4`） | 与 Tomcat 同机 |
| 缓存 | Redis（默认 6379） | 购物车、库存预扣、幂等、延迟关单均依赖它 |
| 应用端口 / 上下文 | `8081` / `/nfmall` | `pom.xml` 的 `<finalName>nfmall</finalName>` 决定上下文路径 |
| 访问地址 | `http://192.168.182.129:8081/nfmall/` | 虚拟机 NAT IP，宿主机与同局域网设备可直接访问 |

> 网络要求：虚拟机的 `8081` 端口对宿主机/局域网可达（VMware NAT 或桥接均可）；云服务器方案还需在安全组放行该端口。
> 端口说明：外置 Tomcat 部署时 `application.yml` 的 `server.port` **不生效**，必须改 `conf/server.xml`，并同步本文与脚本中的 `APP_PORT`。

## 2. 工程包与目录

发布物：`dist/nfmall-project.tar.gz`（同内容 `.zip`），包内不含 `.git` / `.idea` / `target`。解压后：

```
nfmall-project/
├── README.md                        # 项目说明与接口清单
├── pom.xml                          # Spring Boot 2.7.18 / JDK 8 / WAR
├── nfmall.war                       # 宿主机 JDK 8 预编译 WAR，上传即可部署
├── src/main/resources/
│   ├── application.yml              # 通用配置（环境变量占位符）
│   ├── application-dev.yml          # 本地开发 profile
│   ├── application-prod.yml         # 虚拟机生产 profile
│   ├── sql/nfmall.sql               # 建库 / 建表 / 账号 / 种子数据
│   ├── sql/reset-data.sql           # 重置数据
│   ├── static/                      # 商城前台 / 控制台 / 登录页（离线可用）
│   └── upload/                      # 内置作品图片
└── deploy/
    ├── vm-setup.sh                  # 一键初始化（推荐入口）
    ├── deploy.sh                    # 备份 → 停启 Tomcat → 健康检查
    ├── setenv.sh                    # Tomcat 的 JDK8 / JVM / prod 参数
    ├── upload-and-deploy.ps1        # Windows 宿主机：打包 → scp → ssh
    ├── env.example                  # 配置模板：复制为 deploy/.env 后填写（实验七加固）
    ├── load-env.sh                  # 配置加载器：source 后导出全部变量（实验七加固）
    └── verify.sh                    # 部署后 7 项验证，输出 PASS/FAIL（实验七加固）
```

## 3. 在宿主机构建 WAR（可选）

若已有 `dist/nfmall-project.tar.gz` 中的预编译 `nfmall.war`，可跳过本节。

```powershell
cd F:\IDEA\Java EE\struts-dome01
mvn -B clean package -DskipTests
# 期望输出：BUILD SUCCESS，产物 target\nfmall.war（约 44 MB）
```

`pom.xml` 关键约定：`<packaging>war</packaging>`、`<finalName>nfmall</finalName>`；
`spring-boot-starter-tomcat` 与 `tomcat-embed-el` 均为 `provided`，避免内嵌 Tomcat 9 的 Servlet 4.0 类与外置 Tomcat 8.5 的 Servlet 3.1 类冲突。

## 4. 上传与解压

在宿主机 PowerShell 执行（把 IP / 用户换成自己的）：

```powershell
scp dist\nfmall-project.tar.gz cy@192.168.182.129:~/
ssh cy@192.168.182.129 "tar -xzf ~/nfmall-project.tar.gz && cd ~/nfmall-project && chmod +x deploy/*.sh"
```

> Windows 打包的 `tar.gz` 不保留可执行位，解压后**必须** `chmod +x deploy/*.sh`（`vm-setup.sh` 内部会再执行一次）。

## 5. 虚拟机前置服务（一次性）

```bash
java -version                        # 期望 1.8.0_514
mvn -v                               # 期望 3.8.8（仅重编译需要）
sudo apt install -y mysql-server redis-server curl
sudo systemctl enable --now mysql redis-server
ls $HOME/apache-tomcat-8.5.100/bin/catalina.sh    # 确认 Tomcat 目录
```

## 6. 数据库初始化

推荐由 `vm-setup.sh` 自动完成；也可手工执行：

```bash
cd ~/nfmall-project
sudo mysql < src/main/resources/sql/nfmall.sql
mysql -unfmall -pnfmall123 -e "USE nf_mall; SHOW TABLES; SELECT COUNT(*) FROM item;"
```

`nfmall.sql` 会：以 `SET NAMES utf8mb4` 建 `nf_mall` 库；建 `category / item / user / nf_order / order_item` 五张表；
创建应用账号 `nfmall/nfmall123` 并授权；写入 6 个分类、2 个账号（`admin`、`zhangsan`，密码均 `123456`，BCrypt 哈希）与 6 件种子作品。
脚本使用 `CREATE TABLE IF NOT EXISTS`，`vm-setup.sh` 会先查 `information_schema.tables`，**仅在库为空时导入**，避免重复数据；需要重置用 `bash deploy/vm-setup.sh --reset`。

> 若 MySQL root 设置了密码，用 `DB_ADMIN_USER` / `DB_ADMIN_PASSWORD` 环境变量传入。
> 应用连接串见 `application-prod.yml`：`jdbc:mysql://${DB_HOST:localhost}:${DB_PORT:3306}/nf_mall?useUnicode=true&characterEncoding=UTF-8&serverTimezone=GMT%2B8&useSSL=false&allowPublicKeyRetrieval=true`。

## 7. 运行期配置（setenv.sh）

> **实验七加固一：配置外置**。此前变量散落在 `setenv.sh`、`vm-setup.sh`、`application-prod.yml` 与本文命令中，搭档部署时容易漏配。现统一由 `deploy/env.example` 给出变量清单，`deploy/.env` 保存本机真实值（已被 `.gitignore` 排除，禁止提交），`deploy/load-env.sh` 负责加载并校验模板占位值：

```bash
cp deploy/env.example deploy/.env
vi deploy/.env                       # 至少改 DB_PASSWORD 与 JWT_SECRET
source deploy/load-env.sh            # 导出 TOMCAT_HOME / APP_PORT / DB_* / REDIS_* 等
```

`vm-setup.sh` 会把 `deploy/setenv.sh` 复制到 `$TOMCAT_HOME/bin/setenv.sh` 并 `chmod +x`，由 `catalina.sh` 自动加载。它统一注入：

- `JAVA_HOME=/usr/lib/jvm/java-8-openjdk-amd64`（避免系统默认 Java 11/17 造成字节码不兼容）；
- `CATALINA_OPTS`：堆 `-Xms256m -Xmx${JVM_XMX:-1024m}`、G1、`-Djava.awt.headless=true`、`-Dfile.encoding=UTF-8`、`-Duser.timezone=GMT+8`、`-Dspring.profiles.active=prod`；
- `SPRING_PROFILES_ACTIVE=prod` 与 `DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_PORT` / `REDIS_HOST` / `REDIS_PORT`；
- `LOG_DIR` / `UPLOAD_DIR` 指向 Tomcat 目录下的绝对路径，避免 `/var/log` 无写权限。

生产环境务必覆盖 `JWT_SECRET`（`application.yml` 中的默认值仅用于开发，不要提交真实密钥）。所有 `.sh` / `.sql` 保持 **LF 行尾**，否则会出现 `/bin/bash^M: bad interpreter`。

## 8. 一键初始化并启动（推荐）

```bash
cd ~/nfmall-project
TOMCAT_HOME=/home/cy/apache-tomcat-8.5.100 APP_PORT=8081 bash deploy/vm-setup.sh
```

脚本依次执行：① 环境预检（war / java / mvn / OS / 内存 / CPU / 探测 Tomcat）→ ② MySQL 初始化（含幂等判断）→ ③ Redis `ping` 检查 → ④ 安装 `setenv.sh` → ⑤ 调用 `deploy.sh` 备份旧版、停 Tomcat、清理旧部署、复制 `nfmall.war` 到 `webapps/`、启动、最长 60 秒健康检查。

仅更新 WAR 的快捷路径：

```bash
scp nfmall.war cy@192.168.182.129:/tmp/nfmall.war
ssh cy@192.168.182.129 "cd ~/nfmall-project && TOMCAT_HOME=/home/cy/apache-tomcat-8.5.100 APP_PORT=8081 bash deploy/deploy.sh /tmp/nfmall.war"
```

在虚拟机上重新编译（需可访问 Maven 仓库或已有 `~/.m2` 缓存）：

```bash
export JAVA_HOME=/usr/lib/jvm/java-8-openjdk-amd64
cd ~/nfmall-project && mvn -B clean package -DskipTests
# 产物 target/nfmall.war，再执行上面的"仅更新 WAR"路径
```

## 9. 验证访问

> **实验七加固二：部署后验证脚本**。`deploy.sh` 原本只做单条 `curl` 健康检查，无法区分「端口不通 / 数据库没导 / Redis 没起 / WAR 没解压」。现提供 `deploy/verify.sh`，一次输出 7 组 PASS / FAIL 与退出码，可单条命令完成下面 9.1—9.4 的全部检查：

```bash
TOMCAT_HOME=/home/cy/apache-tomcat-8.5.100 APP_PORT=8081 bash deploy/verify.sh
# 期望：=== 汇总：PASS=... FAIL=0 ===  且退出码 0
```

```bash
# 9.1 健康检查（deploy.sh 内部使用同一 URL）
curl -fsS http://127.0.0.1:8081/nfmall/api/categories

# 9.2 作品列表接口
curl -fsS "http://127.0.0.1:8081/nfmall/api/items?page=1&size=6"

# 9.3 启动日志
tail -100 /home/cy/apache-tomcat-8.5.100/logs/catalina.out

# 9.4 Redis 连通性（购物车 / 下单依赖）
redis-cli ping        # 期望 PONG
```

浏览器访问 `http://192.168.182.129:8081/nfmall/`；`admin/123456` 进管理控制台，`zhangsan/123456` 逛商城。
从**另一台电脑或手机**（同一局域网）打开同一地址即可完成非 IDE 访问验证。

核心业务闭环验证顺序：

1. `/nfmall/index.html` 用 `zhangsan / 123456` 登录，页面保存 JWT；
2. `/nfmall/shop.html#/shop` 查看作品列表，按分类筛选、搜索；
3. 进入作品详情，加入购物袋（超过库存会提示"库存不足"）；
4. `#/checkout` 填写收货信息并提交订单（`@Idempotent` 防重复提交，Redis Lua 预扣库存 + DB `stock >= quantity` 兜底）；
5. `#/success` 与"我的订单"看到新订单，状态为 `0 待支付`；
6. 调用 `POST /nfmall/api/pay/{orderNo}` 模拟支付，状态变为 `1 已支付`；
7. 15 分钟未支付的订单由延迟关单队列自动取消并回补库存。

## 10. 常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| 访问 404 | 上下文路径不是 `/` 或项目名全称 | 固定使用 `/nfmall`（由 WAR 文件名决定） |
| 接口 500 / `Connection refused: localhost/127.0.0.1:6379` | Redis 未启动，购物车、库存预扣、幂等均不可用 | `sudo systemctl start redis-server`；`redis-cli ping` 应返回 `PONG` |
| `Communications link failure` | MySQL 未启动，或 `DB_*` 账号与 `nfmall.sql` 不一致 | `sudo systemctl start mysql`；核对 `DB_USER/DB_PASSWORD`；确认 `sql/nfmall.sql` 已导入 |
| 中文乱码 | SQL 未以 utf8mb4 导入，或 JVM 编码不对 | 确认 `SET NAMES utf8mb4` 与 `-Dfile.encoding=UTF-8` |
| 图片 404 | 上传目录未建立或映射失效 | `mkdir -p $TOMCAT_HOME/upload`，核对 `UPLOAD_DIR`；war 内置 `upload/` 可作兜底 |
| 启动报 Servlet 相关 `NoSuchMethodError` | 用了未把内嵌 Tomcat 设为 `provided` 的 WAR | 使用本工程 `pom.xml` 重新打包，确认 `tomcat-embed-core` 位于 `WEB-INF/lib-provided` |
| `/bin/bash^M: bad interpreter` | 脚本是 CRLF 行尾 | `sed -i 's/\r$//' deploy/*.sh` 或 `dos2unix deploy/*.sh` |
| 端口不通 | `conf/server.xml` 的 Connector 不是 8081，或防火墙/安全组未放行 | 改 Connector 后同步 `APP_PORT` 与访问 URL；云服务器放行安全组 |
| 数据库反复初始化 | 用了 `--reset` 或删了数据卷 | 去掉 `--reset`；`vm-setup.sh` 检测到已有表会跳过导入 |
| 内存不足 / 启动慢 | 小内存虚拟机堆过大 | `JVM_XMX=512m` 覆盖默认 1024m |

## 11. 回滚

`deploy.sh` 每次部署前把旧 WAR 备份到 `$TOMCAT_HOME/backup/nfmall-<时间戳>.war`，只保留最近 5 个：

```bash
cp /home/cy/apache-tomcat-8.5.100/backup/nfmall-<时间戳>.war \
   /home/cy/apache-tomcat-8.5.100/webapps/nfmall.war
TOMCAT_HOME=/home/cy/apache-tomcat-8.5.100 APP_PORT=8081 bash deploy/deploy.sh
```

## 12. 命令速查

```bash
# 宿主机
mvn -B clean package -DskipTests
scp dist\nfmall-project.tar.gz cy@192.168.182.129:~/

# 虚拟机
source deploy/load-env.sh
TOMCAT_HOME=/home/cy/apache-tomcat-8.5.100 APP_PORT=8081 bash deploy/vm-setup.sh
TOMCAT_HOME=/home/cy/apache-tomcat-8.5.100 APP_PORT=8081 bash deploy/verify.sh
curl -fsS http://127.0.0.1:8081/nfmall/api/categories
tail -100 $TOMCAT_HOME/logs/catalina.out
# 浏览器（任意设备）
# http://192.168.182.129:8081/nfmall/
```

## 13. 部署故障分支（实验七加固三）

> 与 `deploy/verify.sh` 的 7 组检查一一对应：先定位、再修复、最后用同一命令验证。
> 以下路径、端口、日志关键字均取自本仓库真实脚本与 `logs/nfmall.log`。

### F1 端口冲突 / 端口不通

```bash
ss -lntp | grep 8081
grep -n 'Connector port' $TOMCAT_HOME/conf/server.xml
```

外置 Tomcat 时 `application.yml` 的 `server.port` **不生效**，端口只由 `conf/server.xml` 决定；也可能是 8081 已被其他 Java 服务占用。处理：改 Connector 或停掉占用进程，并同步 `deploy/.env` 的 `APP_PORT`、访问 URL 与 `deploy.sh` 的 `HEALTH_URL`。验证：`verify.sh` 第 4 组 PASS。

### F2 数据库连接失败

```bash
sudo systemctl status mysql
mysql -N -B -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='nf_mall'"
tail -50 $TOMCAT_HOME/logs/catalina.out | grep -i 'Communications link failure\|Access denied'
```

常见原因是 `DB_*` 与 `sql/nfmall.sql` 建的账号不一致、库未导入，或 `vm-setup.sh` 检测到已有表而跳过导入。处理：`source deploy/load-env.sh` 核对变量；库为空时执行 `sudo mysql < src/main/resources/sql/nfmall.sql`；要重置数据用 `bash deploy/vm-setup.sh --reset`（执行 `sql/reset-data.sql`）。验证：`SELECT COUNT(*) FROM item` 应为 6，`verify.sh` 第 6 组 PASS。

### F3 Tomcat 版本不对

```bash
$TOMCAT_HOME/bin/catalina.sh version | head -3
grep -rn "jakarta\." src/main/java pom.xml      # 应无输出
```

现象为启动日志出现 `Apache Tomcat/10`、`NoSuchMethodError: javax.servlet...` 或找不到 `javax/servlet/Filter`。原因：Tomcat 10+ 使用 `jakarta.*`，与课程 Java EE 8 / `javax.*` 基线不兼容；或 WAR 混入未设 `provided` 的内嵌 Tomcat 类。处理：**不要改用 jakarta.servlet**，换回 Tomcat 9（本仓库实测环境为 8.5.100），并用本仓库 `pom.xml` 重新打包，确认 `tomcat-embed-core` 位于 `WEB-INF/lib-provided`。验证：`verify.sh` 第 2 组读到的版本应为 8.5.x / 9.x。

### F4 WAR 包未解压

```bash
ls -l $TOMCAT_HOME/webapps/nfmall.war
ls -ld $TOMCAT_HOME/webapps/nfmall/
grep -n 'deployWAR' $TOMCAT_HOME/logs/catalina.out | tail -5
df -h $TOMCAT_HOME
```

原因通常为 `autoDeploy` 关闭、war 权限不是 644、磁盘空间不足或旧目录残留。处理：`rm -rf $TOMCAT_HOME/webapps/nfmall`，`chmod 644 nfmall.war` 后用 `deploy.sh` 重部署（脚本会先把旧 WAR 备份到 `$TOMCAT_HOME/backup`）。验证：`verify.sh` 第 3 组两项均 PASS。

### F5 上下文路径错误（404）

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8081/nfmall/index.html
curl -sS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8081/index.html
```

上下文路径由 `pom.xml` 的 `<finalName>nfmall</finalName>`（WAR 文件名）决定，固定为 `/nfmall`，既不是 `/`，也不是仓库名 `struts-dome01`。处理：访问 `http://<虚拟机IP>:8081/nfmall/index.html`；若 WAR 被改名，改回 `nfmall.war`。验证：`verify.sh` 第 5、7 组 PASS。

### F6 Redis 连接拒绝（本仓库真实日志）

`logs/nfmall.log` 曾出现 `RedisConnectionFailureException: Unable to connect to localhost:6379`。处理：`sudo systemctl start redis-server`，`redis-cli ping` 应返回 `PONG`，再核对 `REDIS_HOST/REDIS_PORT`。验证：`verify.sh` 第 6 组 PASS。

| 现象 | 定位命令 | 修复动作 | 验证组 |
|---|---|---|---|
| F1 端口冲突 / 不通 | `ss -lntp \| grep 8081` | 改 `conf/server.xml` 或 `APP_PORT`，同步 HEALTH_URL | 第 4 组 |
| F2 数据库连接失败 | `mysql -N -B -e "..."` | 核对 `DB_*`、导入 `sql/nfmall.sql`、必要时 `--reset` | 第 6 组 |
| F3 Tomcat 版本不对 | `catalina.sh version` | 换回 8.5/9，重打包并确认 `provided`，不得用 `jakarta.*` | 第 2 组 |
| F4 WAR 未解压 | `ls webapps/`、`grep deployWAR` | 清旧目录、`chmod 644`、走 `deploy.sh` 重部署 | 第 3 组 |
| F5 上下文路径错误 | `curl -w '%{http_code}'` | 固定访问 `/nfmall`，WAR 名必须为 `nfmall.war` | 第 5、7 组 |

## 14. 部署工件清单与仓库状态（实验七）

| 工件 | 仓库实际路径 | 作用 | 当前 git 状态 |
|---|---|---|---|
| 虚拟机一键部署脚本 | `deploy/vm-setup.sh` | 环境预检 → SQL → Redis → setenv → 启动 → 健康检查 | 未推送（`??`） |
| 增量部署脚本 | `deploy/deploy.sh` | 备份 → 停启 Tomcat → 健康检查（最长 60 秒） | 已跟踪，有未提交修改 |
| Windows 上传脚本 | `deploy/upload-and-deploy.ps1` | 打包 → scp → ssh | 已跟踪，有未提交修改 |
| Tomcat 运行期配置 | `deploy/setenv.sh` | JDK 8 / JVM / prod / `DB_*` 默认值 | 已跟踪，有未提交修改 |
| 配置模板 | `deploy/env.example` | 变量清单与占位值（可提交） | 未推送（`??`） |
| 配置加载器 | `deploy/load-env.sh` | `source` 后导出变量并校验占位值 | 未推送（`??`） |
| 部署后验证脚本 | `deploy/verify.sh` | 7 组 PASS/FAIL，覆盖 F1—F5 | 未推送（`??`） |
| 部署文档 | `DEPLOY.md` | 环境、构建、验证、故障分支、工件清单 | 未推送（`??`） |
| 数据库初始化脚本 | `src/main/resources/sql/nfmall.sql` | 建库建表、账号、6 件种子作品 | 已跟踪 |
| 数据重置脚本 | `src/main/resources/sql/reset-data.sql` | 配合 `--reset` 使用 | 已跟踪 |
| 生产配置模板 | `src/main/resources/application-prod.yml` | `${DB_*}` / `${REDIS_*}` / `${LOG_DIR}` 占位 | 已跟踪，有未提交修改 |
| 项目构建文件 | `pom.xml` | `war` / `<finalName>nfmall</finalName>` / `provided` | 已跟踪，有未提交修改 |
| 发布工程包 | `dist/nfmall-project.tar.gz` | 预编译 WAR + 全部部署脚本 | 被 `.gitignore` 忽略，未入库 |
| `Dockerfile` / `docker-compose.yml` | — | 本方案未采用容器化，理由见实验七报告第 4 节部署决策说明 | 不适用 |

> 当前远程 `origin` 为 `https://github.com/cy147123/struts-dome01.git`，仅有 1 次提交 `fe547af`。实验六已指出「clone 后 `DEPLOY.md` / `vm-setup.sh` / `dist` 均缺失」这一可复现性缺口；本实验新增的 `env.example`、`load-env.sh`、`verify.sh` 同样尚未推送。**实验八最终提交前必须把上表所有 `??` 文件一并 `git add` 并提交**，否则搭档克隆后仍无法按本文复现。

> 说明：上表「当前 git 状态」是实验七核查时点的记录，保留作为问题溯源；**最新入库状态以第 15.5 节与 `git status --short` / `git ls-files` 为准**。

## 15. 从 git clone 开始的复现入口（实验八补齐）

本节落实实验六报告表 9 的五条改进建议，使本文不再假设「已拿到本地预编译工程包」，而是能从一次干净克隆开始执行。第 1—14 节的命令与章节行号保持不变。

### 15.1 起始命令与版本锚点（建议 2）

```bash
git clone https://github.com/cy147123/struts-dome01.git
cd struts-dome01
git log -1 --format='%h %ad %s' --date=iso     # 记录本次部署对应的提交
git status --short                             # 确认工作区干净
```

部署文档、构建脚本、配置模板与验证脚本均随仓库一起克隆得到，无需搭档另行发送。若不想使用 Release 工程包，先执行源码构建（见 15.2），再按第 5—9 节执行数据库、Redis、`setenv.sh`、部署与健康检查。

### 15.2 两条启动路径与 dist/ 说明（建议 3）

| 路径 | 前提 | 命令 | 适用 |
|---|---|---|---|
| A 预编译工程包 | 从 GitHub Release 下载 `nfmall-project.tar.gz`（或由维护者提供） | 解压后按第 4、8 节执行 | 目标机无 Maven、网络受限 |
| B 源码构建（默认，推荐） | JDK 8 + Maven 3.8+ | `mvn -B clean package -DskipTests` → `target/nfmall.war`，再按第 6—9 节 | 一次干净 clone 即可复现 |

`dist/` 与 `generated-images/`、`tmp-hash/` 均被 `.gitignore` 忽略，**不在仓库内**，因此 `git clone` 后路径 A 不可用；本文第 2/4/8 节中涉及 `dist/nfmall-project.tar.gz` 的步骤应改走路径 B。两条路径在 `deploy/vm-setup.sh` 中均有对应处理，执行前用 `ls -l dist/ target/*.war` 判断走哪一条。

### 15.3 容器版本与课程基线差异（建议 4）

| 项 | 课程统一基线 | 本工程实测 | 处置 |
|---|---|---|---|
| 命名空间 | Java EE 8 / `javax.servlet.*` 等 | Spring Boot 2.7.18，两个安全类均 `import javax.servlet.*`，全仓无 `jakarta.*` | 符合；不得因升级建议改包名 |
| Servlet 容器 | Tomcat 9 | 外置 Tomcat 8.5.100（Servlet 3.1） | 如实登记差异；WAR 内嵌 Tomcat 依赖为 `provided`，放入 `WEB-INF/lib-provided`，不与容器冲突 |
| 禁止项 | 不得用 Tomcat 10+ / Jakarta EE 9+ | 未使用 | Tomcat 10+ 会把包名整体切换为 `jakarta.*`，与现有代码不兼容，遇此建议必须整体拒绝（见实验五、七的 AI 兼容性判断） |

部署前用 `$TOMCAT_HOME/bin/catalina.sh version` 确认主版本；`deploy/verify.sh` 第 2 组会对此自动判定，命中 Tomcat 10+ 直接 FAIL。

### 15.4 变量化占位与端口自检（建议 5）

本文第 1—12 节出现的 `192.168.182.129`、`/home/cy/apache-tomcat-8.5.100`、`nfmall123` 均为**示例值**，换机器时应按下表替换，不要在文档中全局硬编码：

| 示例值 | 替换为 | 来源 |
|---|---|---|
| `192.168.182.129` | `<VM_IP>` | `ip -4 addr` / VMware NAT 分配 |
| `/home/cy/apache-tomcat-8.5.100` | `$TOMCAT_HOME` | `deploy/load-env.sh` 或 `deploy/.env` |
| `nfmall123` / JWT 密钥 | `${DB_PASSWORD}` / `${JWT_SECRET}` | `deploy/env.example` → `deploy/.env`（被 `.gitignore` 排除，勿入库） |
| `8081` | `${APP_PORT}` | `conf/server.xml` 的 `<Connector port=...>` |

部署前置自检，避免端口冲突与漏配：

```bash
ss -lntp | grep 8081            # 端口是否被占用
bash -n deploy/load-env.sh deploy/verify.sh
source deploy/load-env.sh       # 无 .env 时告警并沿用默认值
git check-ignore -v deploy/.env # 确认真实凭据文件不会入库
```

### 15.5 工件入库与提交状态（建议 1）

实验八最终提交时，已把此前处于 `??` 状态的 `DEPLOY.md`、`deploy/vm-setup.sh`、`deploy/env.example`、`deploy/load-env.sh`、`deploy/verify.sh` 以及 `README.md` 的部署入口与配对验证小节一并纳入版本管理；`README.md` 顶部提供本文链接。误配置的远程 `github → struts-dome001.git` 已清理，推送统一使用 `origin`。

最终提交哈希与提交次数以 `git log -1` / `git rev-list --count HEAD` 为准，详见实验八报告第 4、5 节；此处不写死哈希，避免文档与仓库状态脱节。搭档侧按本文独立复现的记录，仍需在其环境中完成并补充访问截图、issue 或签名（见 `README.md` 的「配对部署验证」小节）。
