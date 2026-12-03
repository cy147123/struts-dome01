#!/bin/bash
# ============================================================
# 运行期配置加载器（实验七 · 部署加固一）
# 用法：source deploy/load-env.sh   （必须在启动 Tomcat / 执行部署脚本之前）
# 作用：把 deploy/.env 中的变量导出到当前 shell，供 setenv.sh、
#       vm-setup.sh、deploy.sh、verify.sh 与 Spring 的 ${...} 占位符读取。
# 若 .env 不存在，则沿用 setenv.sh / application-prod.yml 的默认值并给出警告。
# ============================================================
ENV_FILE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/.env"

if [ ! -f "$ENV_FILE" ]; then
    echo "[警告] 未找到 $ENV_FILE，使用脚本内置默认值。" >&2
    echo "        建议执行：cp deploy/env.example deploy/.env 并按目标机填写。" >&2
else
    set -a
    # shellcheck disable=SC1090
    . "$ENV_FILE"
    set +a
    echo "[配置] 已加载 $ENV_FILE"
    echo "        APP_PORT=${APP_PORT:-8081}  CONTEXT_PATH=${CONTEXT_PATH:-/nfmall}"
    echo "        TOMCAT_HOME=${TOMCAT_HOME:-自动探测}  DB_HOST=${DB_HOST:-localhost}"

    # 防止把模板占位值当成真实凭据直接上线
    case "${DB_PASSWORD:-}" in
        ''|change_me*) echo "[警告] DB_PASSWORD 仍是模板占位值，请填写真实值。" >&2 ;;
    esac
    case "${JWT_SECRET:-}" in
        ''|*change_me_to_a_random*) echo "[警告] JWT_SECRET 仍是模板占位值，请填写真实值。" >&2 ;;
    esac
fi
