#!/bin/bash
# ============================================================
# NfMall 虚拟机端部署脚本（Ubuntu 22.04 / Tomcat 8.5 / JDK 8）
# 用法：TOMCAT_HOME=/path/to/tomcat APP_PORT=8081 bash deploy.sh [war路径]
# 默认 war 路径：/tmp/nfmall.war；也可用工程包内的 nfmall.war
# ============================================================
set -e

WAR_SOURCE=${1:-/tmp/nfmall.war}
APP_PORT=${APP_PORT:-8081}

# Tomcat 目录自动探测：优先环境变量，其次用户家目录、/opt、/usr/local
if [ -z "$TOMCAT_HOME" ]; then
    for d in "$HOME"/apache-tomcat-* /opt/tomcat* /usr/local/tomcat* /usr/share/tomcat*; do
        if [ -f "$d/bin/catalina.sh" ]; then TOMCAT_HOME="$d"; break; fi
    done
fi
TOMCAT_HOME=${TOMCAT_HOME:-/opt/tomcat8}

WAR_TARGET="$TOMCAT_HOME/webapps/nfmall.war"
BACKUP_DIR="$TOMCAT_HOME/backup"
HEALTH_URL="http://127.0.0.1:${APP_PORT}/nfmall/api/categories"

if [ ! -f "$WAR_SOURCE" ]; then
    echo "[错误] 找不到 war 包: $WAR_SOURCE"; exit 1
fi
if [ ! -f "$TOMCAT_HOME/bin/catalina.sh" ]; then
    echo "[错误] 找不到 Tomcat: $TOMCAT_HOME（请用 TOMCAT_HOME 环境变量指定）"; exit 1
fi
if ! command -v curl >/dev/null 2>&1; then
    echo "[错误] 未安装 curl（健康检查需要）"; exit 1
fi

echo ">>> 0. 环境检查"
echo "    Java   : $(java -version 2>&1 | head -1)"
echo "    Tomcat : $TOMCAT_HOME"
echo "    WAR    : $WAR_SOURCE"
mkdir -p "$TOMCAT_HOME/upload" "$TOMCAT_HOME/logs" "$BACKUP_DIR"

echo ">>> 1. 备份旧版本"
[ -f "$WAR_TARGET" ] && cp "$WAR_TARGET" "$BACKUP_DIR/nfmall-$(date +%Y%m%d%H%M%S).war"
ls -1t "$BACKUP_DIR"/nfmall-*.war 2>/dev/null | tail -n +6 | xargs -r rm -f

echo ">>> 2. 停止 Tomcat"
"$TOMCAT_HOME/bin/shutdown.sh" >/dev/null 2>&1 || true
sleep 5
# 只清理属于本 Tomcat 实例的残留进程，避免误杀其他 Java 服务
pkill -f "catalina.base=$TOMCAT_HOME" >/dev/null 2>&1 || true

echo ">>> 3. 清理旧部署并复制新 war"
rm -rf "$TOMCAT_HOME/webapps/nfmall"
cp "$WAR_SOURCE" "$WAR_TARGET"
chmod 644 "$WAR_TARGET"

echo ">>> 4. 启动 Tomcat"
"$TOMCAT_HOME/bin/startup.sh"

echo ">>> 5. 健康检查（最长 60 秒）"
for i in $(seq 1 30); do
    if curl -sf -o /dev/null "$HEALTH_URL"; then
        echo ">>> 部署成功：http://${VM_IP:-<虚拟机IP>}:${APP_PORT}/nfmall"
        echo "    后台接口：http://${VM_IP:-<虚拟机IP>}:${APP_PORT}/nfmall/api/categories"
        exit 0
    fi
    sleep 2
done
echo ">>> [警告] 健康检查未通过，请查看：tail -100 $TOMCAT_HOME/logs/catalina.out"
echo ">>> 排查：1) conf/server.xml Connector 端口是否为 $APP_PORT"
echo "          2) MySQL/Redis 是否已启动  3) 数据库是否已导入 sql/nfmall.sql"
exit 1
