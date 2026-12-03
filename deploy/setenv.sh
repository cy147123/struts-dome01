#!/bin/bash
# ============================================================
# Tomcat 8.5 setenv.sh —— 目标环境：Ubuntu 22.04 / OpenJDK 1.8.0_514
# 由 catalina.sh 自动加载，放到 $TOMCAT_HOME/bin/setenv.sh 并 chmod +x
# 可用环境变量覆盖：JVM_XMX、DB_USER、DB_PASSWORD、REDIS_HOST、
#                   REDIS_PORT、REDIS_PASSWORD、JWT_SECRET、UPLOAD_DIR
# ============================================================
CATA_HOME="${CATALINA_HOME:-$(cd "$(dirname "$0")/.." && pwd)}"

# 显式指定 JDK 8（截图环境：/usr/lib/jvm/java-8-openjdk-amd64/jre），
# 避免系统默认 java 是 11/17 时 Tomcat 误用高版本 JDK
if [ -z "$JAVA_HOME" ] && [ -d /usr/lib/jvm/java-8-openjdk-amd64 ]; then
    export JAVA_HOME=/usr/lib/jvm/java-8-openjdk-amd64
fi
if [ -n "$JAVA_HOME" ]; then
    if [ -d "$JAVA_HOME/jre" ]; then export JRE_HOME="$JAVA_HOME/jre"; else export JRE_HOME="$JAVA_HOME"; fi
fi

# 小内存虚拟机保守堆配置：默认 1GB，2GB 内存机器可设 JVM_XMX=512m
XMX="${JVM_XMX:-1024m}"
CATALINA_OPTS="$CATALINA_OPTS -Xms256m -Xmx${XMX}"
CATALINA_OPTS="$CATALINA_OPTS -XX:MetaspaceSize=128m -XX:MaxMetaspaceSize=256m"
CATALINA_OPTS="$CATALINA_OPTS -XX:+UseG1GC -XX:MaxGCPauseMillis=100"
CATALINA_OPTS="$CATALINA_OPTS -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=$CATA_HOME/logs/"
# 无图形界面的 Ubuntu Server：避免字体/随机数阻塞启动
CATALINA_OPTS="$CATALINA_OPTS -Djava.awt.headless=true -Djava.security.egd=file:/dev/./urandom"
# 运行期配置：prod profile、绝对路径日志/上传目录、统一时区与编码
CATALINA_OPTS="$CATALINA_OPTS -Dspring.profiles.active=prod"
CATALINA_OPTS="$CATALINA_OPTS -DLOG_DIR=$CATA_HOME/logs -DUPLOAD_DIR=${UPLOAD_DIR:-$CATA_HOME/upload}"
CATALINA_OPTS="$CATALINA_OPTS -Duser.timezone=GMT+8 -Dfile.encoding=UTF-8"
export CATALINA_OPTS

# Spring Boot 通过环境变量读取（application-*.yml 中的 ${...} 占位符）
export SPRING_PROFILES_ACTIVE=prod
export DB_USER="${DB_USER:-nfmall}"
export DB_PASSWORD="${DB_PASSWORD:-nfmall123}"
export DB_HOST="${DB_HOST:-localhost}"
export DB_PORT="${DB_PORT:-3306}"
export REDIS_HOST="${REDIS_HOST:-localhost}"
export REDIS_PORT="${REDIS_PORT:-6379}"

mkdir -p "$CATA_HOME/logs" "$CATA_HOME/upload"

# 注意：外置 Tomcat 时 server.port 无效，端口由 conf/server.xml 的 Connector 决定
