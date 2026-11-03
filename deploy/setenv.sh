#!/bin/bash
# ============================================================
# Tomcat 8 JVM 参数配置（放到 $TOMCAT_HOME/bin/setenv.sh）
# 针对 4GB 内存 / 2 核的 Ubuntu-Server 虚拟机优化
# chmod +x setenv.sh 后无需修改 catalina.sh，startup.sh 会自动加载
# ============================================================
CATA_HOME="$(dirname "$(dirname "$0")")"

# 堆内存：4GB 虚拟机中 MySQL + Redis + 系统已占用大部分，
# Tomcat 分配 1GB 堆即可满足本课程项目
CATALINA_OPTS="$CATALINA_OPTS -Xms256m -Xmx1024m"
CATALINA_OPTS="$CATALINA_OPTS -XX:MetaspaceSize=128m -XX:MaxMetaspaceSize=256m"

# 使用 G1（JDK8u40+ 支持），减少长停顿
CATALINA_OPTS="$CATALINA_OPTS -XX:+UseG1GC -XX:MaxGCPauseMillis=100"

# OOM 时自动 dump，便于排查
CATALINA_OPTS="$CATALINA_OPTS -XX:+HeapDumpOnOutOfMemoryError"
CATALINA_OPTS="$CATALINA_OPTS -XX:HeapDumpPath=$CATA_HOME/logs/"

# 指定运行时激活 prod 配置（对应 application-prod.yml）
CATALINA_OPTS="$CATALINA_OPTS -Dspring.profiles.active=prod"

# 上传目录（对应 application.yml 中 nfmall.upload.dir），放 Tomcat 目录下避免权限问题
CATALINA_OPTS="$CATALINA_OPTS -DUPLOAD_DIR=$CATA_HOME/upload"

# 系统时区统一
CATALINA_OPTS="$CATALINA_OPTS -Duser.timezone=GMT+8 -Dfile.encoding=UTF-8"

# 注意：端口不在本文件配置！
# 外置 Tomcat 部署时 server.port 无效，端口由 conf/server.xml 的 Connector 决定：
#   <Connector port="8081" protocol="HTTP/1.1" ... />
# 8080 被占用（被其他进程或另一个 Tomcat 占用）时改这里，改完必须重启 Tomcat。

export CATALINA_OPTS
