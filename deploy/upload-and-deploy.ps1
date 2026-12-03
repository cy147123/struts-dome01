# ============================================================
# NfMall 宿主机一键部署脚本（PowerShell，Windows -> Ubuntu 虚拟机）
# 流程：mvn 打包 -> scp 上传 war 与 deploy.sh -> ssh 触发远程部署
# 用法：powershell -File deploy\upload-and-deploy.ps1
# ============================================================
$ErrorActionPreference = "Stop"

# >>> 按实际情况修改以下变量 <<<
$VmHost = "192.168.182.129"                     # 虚拟机 NAT IP
$VmUser = "cy"                                  # SSH 用户
$TomcatDir = "/home/cy/apache-tomcat-8.5.100"   # 虚拟机中 Tomcat 路径
$AppPort = "8081"                               # Tomcat Connector 端口

$ProjectRoot = Split-Path $PSScriptRoot -Parent
$WarPath = Join-Path $ProjectRoot "target\nfmall.war"
$DeploySh = Join-Path $PSScriptRoot "deploy.sh"

Write-Host ">>> [1/3] Maven 打包（JDK 8，跳过测试）..." -ForegroundColor Cyan
Push-Location $ProjectRoot
try {
    mvn -B clean package -DskipTests
} finally {
    Pop-Location
}
if ($LASTEXITCODE -ne 0) { Write-Host "打包失败" -ForegroundColor Red; exit 1 }
if (-not (Test-Path $WarPath)) { Write-Host "未找到 $WarPath" -ForegroundColor Red; exit 1 }

Write-Host ">>> [2/3] scp 上传 war 与部署脚本..." -ForegroundColor Cyan
scp $WarPath "${VmUser}@${VmHost}:/tmp/nfmall.war"
if ($LASTEXITCODE -ne 0) { Write-Host "上传 war 失败，请检查 ssh 免密登录" -ForegroundColor Red; exit 1 }
scp $DeploySh "${VmUser}@${VmHost}:/tmp/deploy.sh"
if ($LASTEXITCODE -ne 0) { Write-Host "上传 deploy.sh 失败" -ForegroundColor Red; exit 1 }

Write-Host ">>> [3/3] ssh 远程执行部署..." -ForegroundColor Cyan
ssh "${VmUser}@${VmHost}" "TOMCAT_HOME=$TomcatDir APP_PORT=$AppPort VM_IP=$VmHost bash /tmp/deploy.sh /tmp/nfmall.war"
if ($LASTEXITCODE -ne 0) { Write-Host "远程部署失败" -ForegroundColor Red; exit 1 }

Write-Host ">>> 部署完成: http://${VmHost}:${AppPort}/nfmall" -ForegroundColor Green
