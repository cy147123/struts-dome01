#!/bin/bash
# ============================================================
# NfMall 虚拟机端部署脚本（Ubuntu-Server 22.04）
# 用法：bash deploy.sh [war包路径]   （Tomcat 在家目录时无需 sudo）
# 默认从 /tmp/nfmall.war 读取宿主机 scp 上传的 war 包
# ============================================================
set -e

WAR_SOURCE=${1:-/tmp/nfmall.war}
# >>> 按实际情况修改：Tomcat 安装目录、端口 <<<
TOMCAT_HOME=${TOMCAT_HOME:-/opt/tomcat8}
# 8080 被占用时改为实际端口（对应 conf/server.xml 中的 Connector port）
APP_PORT=${APP_PORT:-8081}
WAR_TARGET="$TOMCAT_HOME/webapps/nfmall.war"
BACKUP_DIR="$TOMCAT_HOME/backup"
HEALTH_URL="http://localhost:${APP_PORT}/nfmall/api/categories"

if [ ! -f "$WAR_SOURCE" ]; then
    echo "[错误] 找不到 war 包: $WAR_SOURCE"; exit 1
fi
if [ ! -d "$TOMCAT_HOME" ]; then
    echo "[错误] 找不到 Tomcat 目录: $TOMCAT_HOME（可用环境变量 TOMCAT_HOME 指定）"; exit 1
fi

echo ">>> 1. 备份旧版本"
mkdir -p "$BACKUP_DIR"
[ -f "$WAR_TARGET" ] && cp "$WAR_TARGET" "$BACKUP_DIR/nfmall-$(date +%Y%m%d%H%M%S).war"
# 只保留最近 5 个备份
ls -1t "$BACKUP_DIR"/nfmall-*.war 2>/dev/null | tail -n +6 | xargs -r rm -f

echo ">>> 2. 停止 Tomcat"
"$TOMCAT_HOME/bin/shutdown.sh" || true
sleep 5
# 强制清理残留进程
pkill -f "$TOMCAT_HOME" 2>/dev/null || true

echo ">>> 3. 清理旧部署并复制新 war"
rm -rf "$TOMCAT_HOME/webapps/nfmall"        # 清理解压目录，防止旧类残留
cp "$WAR_SOURCE" "$WAR_TARGET"
chown tomcat:tomcat "$WAR_TARGET" 2>/dev/null || true

echo ">>> 4. 启动 Tomcat"
"$TOMCAT_HOME/bin/startup.sh"

echo ">>> 5. 健康检查（最长等待 60 秒）"
for i in $(seq 1 30); do
    if curl -sf -o /dev/null "$HEALTH_URL"; then
        echo ">>> 部署成功！访问地址: http://${VM_IP:-<虚拟机IP>}:${APP_PORT}/nfmall"
        exit 0
    fi
    sleep 2
done
echo ">>> [警告] 健康检查未通过，请查看日志: tail -100 $TOMCAT_HOME/logs/catalina.out"
echo ">>> 若端口无监听，请检查 conf/server.xml 的 Connector port 是否与 APP_PORT 一致"
exit 1
