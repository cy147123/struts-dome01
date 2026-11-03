# ============================================================
# NfMall 宿主机一键部署脚本（PowerShell，Windows 宿主机 -> VMware 虚拟机）
# 流程：mvn 打包 -> scp 上传 -> ssh 执行虚拟机端 deploy.sh
# 用法：powershell -File deploy\upload-and-deploy.ps1
# ============================================================
$ErrorActionPreference = "Stop"

# >>> 按实际情况修改以下三个变量 <<<
$VmHost = "192.168.182.129"          # 虚拟机 NAT IP（已确认 ens33: 192.168.182.129）
$VmUser = "cy"                       # SSH 用户（cy@ubuntu-server）
$TomcatDir = "/home/cy/apache-tomcat-8.5.100"   # 虚拟机中 Tomcat 路径
$AppPort = "8081"                    # Tomcat 实际端口（8080 被占用时改这里）

$ProjectRoot = Split-Path $PSScriptRoot -Parent
$WarPath = Join-Path $ProjectRoot "target\nfmall.war"

Write-Host ">>> [1/3] Maven 打包（跳过测试）..." -ForegroundColor Cyan
Push-Location $ProjectRoot
try {
    # 虚拟机/宿主机均为 JDK 8，直接用 JAVA_HOME 编译；若宿主机 JAVA_HOME 为 JDK8 可去掉该行
    mvn -B clean package -DskipTests "-Dspring.profiles.active=prod"
} finally {
    Pop-Location
}
if ($LASTEXITCODE -ne 0) { Write-Host "打包失败" -ForegroundColor Red; exit 1 }
if (-not (Test-Path $WarPath)) { Write-Host "未找到 $WarPath" -ForegroundColor Red; exit 1 }

Write-Host ">>> [2/3] SCP 上传 war 到虚拟机..." -ForegroundColor Cyan
scp $WarPath "${VmUser}:@${VmHost}:/tmp/nfmall.war"
if ($LASTEXITCODE -ne 0) { Write-Host "上传失败，请检查 ssh 免密登录" -ForegroundColor Red; exit 1 }

Write-Host ">>> [3/3] SSH 远程执行部署脚本..." -ForegroundColor Cyan
ssh "${VmUser}@${VmHost}" "TOMCAT_HOME=$TomcatDir APP_PORT=$AppPort VM_IP=$VmHost bash /tmp/deploy.sh /tmp/nfmall.war"

Write-Host ">>> 部署完成: http://${VmHost}:${AppPort}/nfmall" -ForegroundColor Green
