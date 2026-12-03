#!/bin/bash
# ============================================================
# NfMall 部署后验证脚本（实验七 · 部署加固二）
# 用法：TOMCAT_HOME=/path/to/tomcat APP_PORT=8081 bash deploy/verify.sh
# 依赖：curl（必需）；mysql、redis-cli（缺失标记为 SKIP，不计入失败）
# 退出码：0 = 关键检查全部通过；1 = 至少一项关键检查失败
# 覆盖 DEPLOY.md 第 13 节五类故障：端口冲突 / 数据库连接失败 /
#       Tomcat 版本不对 / WAR 未解压 / 上下文路径错误。
# ============================================================
set -u
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
# shellcheck disable=SC1091
[ -f "$SCRIPT_DIR/load-env.sh" ] && . "$SCRIPT_DIR/load-env.sh"

TOMCAT_HOME="${TOMCAT_HOME:-/opt/tomcat8}"
APP_PORT="${APP_PORT:-8081}"
CONTEXT_PATH="${CONTEXT_PATH:-/nfmall}"
BASE="http://127.0.0.1:${APP_PORT}${CONTEXT_PATH}"
PASS=0
FAIL=0
ok()   { printf '  [PASS] %s\n' "$1"; PASS=$((PASS + 1)); }
no()   { printf '  [FAIL] %s\n' "$1"; FAIL=$((FAIL + 1)); }
skip() { printf '  [SKIP] %s\n' "$1"; }

echo "=== NfMall 部署后验证 | $BASE ==="

echo "--- 1. 配置模板与凭据（F0）---"
[ -f "$SCRIPT_DIR/env.example" ] && ok "deploy/env.example 存在" || no "缺少配置模板"
if [ -f "$SCRIPT_DIR/.env" ]; then
    case "$(grep -E '^DB_PASSWORD=' "$SCRIPT_DIR/.env" | head -1)" in
        *change_me*|'') no "DB_PASSWORD 仍为模板占位值" ;;
        *) ok "DB_PASSWORD 已填写（明文不打印、不入库）" ;;
    esac
else
    skip "deploy/.env 未创建（沿用 setenv.sh 默认值）"
fi

echo "--- 2. Tomcat 版本与进程（F3）---"
if [ -x "$TOMCAT_HOME/bin/catalina.sh" ]; then
    V="$("$TOMCAT_HOME/bin/catalina.sh" version 2>/dev/null | grep 'Server version' | head -1)"
    case "$V" in
        *Tomcat/9.*|*Tomcat/8.5*) ok "$V（javax.*，未使用 Tomcat 10+）" ;;
        *Tomcat/10*) no "$V —— Tomcat 10+ 与 Java EE 8 基线冲突" ;;
        '') skip "未能读取版本号" ;;
        *) no "$V —— 与课程基线不符" ;;
    esac
else
    no "找不到 $TOMCAT_HOME/bin/catalina.sh"
fi
if command -v pgrep >/dev/null 2>&1; then
    pgrep -f "catalina.base=$TOMCAT_HOME" >/dev/null 2>&1 \
        && ok "Tomcat 进程在运行" || no "Tomcat 进程未运行"
else
    skip "pgrep 不可用"
fi

echo "--- 3. WAR 与上下文路径（F4 / F5）---"
[ -f "$TOMCAT_HOME/webapps/nfmall.war" ] \
    && ok "webapps/nfmall.war 存在" || no "WAR 未部署到 webapps"
[ -d "$TOMCAT_HOME/webapps/nfmall" ] \
    && ok "WAR 已解压，上下文固定为 $CONTEXT_PATH" || no "WAR 未解压（查 catalina.out 的 deployWAR）"

echo "--- 4. 端口监听（F1）---"
if command -v curl >/dev/null 2>&1; then
    curl -sS -o /dev/null --max-time 3 "http://127.0.0.1:${APP_PORT}/" \
        && ok "端口 ${APP_PORT} 可连接" \
        || no "端口 ${APP_PORT} 无响应（查 conf/server.xml 的 Connector 与防火墙）"
else
    no "未安装 curl（无法做健康检查）"
fi

echo "--- 5. 健康检查接口 ---"
if command -v curl >/dev/null 2>&1; then
    CODE="$(curl -sS -o /tmp/nfmall_verify.json -w '%{http_code}' --max-time 5 \
            "$BASE/api/categories" 2>/dev/null)"
    if [ "$CODE" = "200" ] && grep -q '"code":200' /tmp/nfmall_verify.json 2>/dev/null; then
        ok "GET $BASE/api/categories -> 200 / code=200"
    else
        no "分类接口异常（HTTP ${CODE:-无响应}，按 DEPLOY.md 第 13 节 F2/F5 排查）"
    fi
fi

echo "--- 6. 数据库与缓存（F2）---"
if command -v mysql >/dev/null 2>&1; then
    N="$(mysql -h "${DB_HOST:-localhost}" -P "${DB_PORT:-3306}" \
         -u "${DB_USER:-nfmall}" -p"${DB_PASSWORD:-nfmall123}" -N -B \
         -e "SELECT COUNT(*) FROM item" nf_mall 2>/dev/null)"
    if [ "${N:-0}" -gt 0 ] 2>/dev/null; then
        ok "nf_mall.item 有 ${N} 件种子作品"
    else
        no "数据库未导入或 DB_* 不正确（重跑 vm-setup.sh 或导入 sql/nfmall.sql）"
    fi
else
    skip "未安装 mysql 客户端"
fi
if command -v redis-cli >/dev/null 2>&1; then
    [ "$(redis-cli -h "${REDIS_HOST:-localhost}" -p "${REDIS_PORT:-6379}" ping 2>/dev/null)" = "PONG" ] \
        && ok "Redis PONG" || no "Redis 未响应（logs/nfmall.log 常见 Connection refused:6379）"
else
    skip "未安装 redis-cli"
fi

echo "--- 7. 登录页与非 IDE 访问地址（F5）---"
if command -v curl >/dev/null 2>&1; then
    C="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 5 "$BASE/index.html" 2>/dev/null)"
    [ "$C" = "200" ] && ok "GET $BASE/index.html -> 200" || no "登录页 HTTP ${C:-无响应}"
fi
echo "  外部访问：http://<虚拟机IP>:${APP_PORT}${CONTEXT_PATH}/index.html"

echo "=== 汇总：PASS=${PASS} FAIL=${FAIL} ==="
[ "$FAIL" -eq 0 ] || exit 1
exit 0
