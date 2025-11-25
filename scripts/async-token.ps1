param (
    [string]$TargetModule
)

# ✅ 模块别名与目标目录的映射
$moduleMap = @{
    "ps"  = "xr-pssmlg"
    "mm"  = "xr-mmsmlg"
    "ys"  = "xr-ymsmlg"
    "sm" = "xr-smsmlg"
}

# 检查输入是否有效
if (-not $moduleMap.ContainsKey($TargetModule)) {
    Write-Host "❌ 错误：不支持的模块 '$TargetModule'。请使用以下之一: $($moduleMap.Keys -join ', ')" -ForegroundColor Red
    exit 1
}

# ✅ 源 TOKEN 文件路径（固定！）
$sourceTokenFilePath = "D:\workfile\dispatchFile\IdkSln\MAZFZ0\.env.development"

if (-not (Test-Path $sourceTokenFilePath)) {
    Write-Host "❌ 错误：源 TOKEN 文件不存在: $sourceTokenFilePath" -ForegroundColor Red
    exit 1
}

# ✅ 从源文件提取 VITE_APP_SIGNATURE_TOKEN
$sourceTokenLine = Get-Content -Path $sourceTokenFilePath | Where-Object { $_ -match '^VITE_APP_SIGNATURE_TOKEN\s*=\s*''(.+)''$' }
if (-not $sourceTokenLine) {
    Write-Host "❌ 错误：在源文件中未找到 VITE_APP_SIGNATURE_TOKEN 的配置: $sourceTokenFilePath" -ForegroundColor Red
    exit 1
}

$sourceTokenValue = $matches[1]
Write-Host "✅ 从源文件中提取到 TOKEN: $sourceTokenValue" -ForegroundColor Green

# ✅ 目标模块对应的目录名
$targetDirName = $moduleMap[$TargetModule]

# ✅ 目标 .env 文件路径
$targetEnvPath = "D:\workfile\dispatchFile\IdkSln\MAZFZ0\Client\$targetDirName\.env.development"

if (-not (Test-Path $targetEnvPath)) {
    Write-Host "❌ 错误：目标模块的 .env.development 文件不存在: $targetEnvPath" -ForegroundColor Red
    exit 1
}

Write-Host "🔄 正在将 TOKEN 同步到目标模块: $TargetModule => $targetEnvPath"

# 读取目标文件内容
$lines = Get-Content -Path $targetEnvPath

$updated = $false
$newLines = @()

foreach ($line in $lines) {
    if ($line -match '^VITE_APP_SIGNATURE_TOKEN\s*=\s*''(.+)''$') {
        # 找到 TOKEN 行，替换为新值
        $newLine = "VITE_APP_SIGNATURE_TOKEN='$sourceTokenValue'"
        $newLines += $newLine
        $updated = $true
        Write-Host "   ✅ 已更新 VITE_APP_SIGNATURE_TOKEN"
    } else {
        $newLines += $line
    }
}

# 如果没有找到 TOKEN 行，则追加
if (-not $updated) {
    Write-Host "   ⚠️  未找到 VITE_APP_SIGNATURE_TOKEN，将新增该配置"
    $newLines += "VITE_APP_SIGNATURE_TOKEN='$sourceTokenValue'"
}

# 写回目标文件
$newLines | Out-File -FilePath $targetEnvPath -Encoding utf8 -Force
Write-Host "   ✔️  目标模块 [$TargetModule] 的 .env.development 文件已成功更新。" -ForegroundColor Green

Write-Host "`n🎉 同步完成！" -ForegroundColor Cyan