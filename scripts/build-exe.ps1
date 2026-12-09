# 使用 Windows 系统自带 .NET C# 编译器一键构建无黑框桌面启动器 PUBG Measure Distance.exe
$ErrorActionPreference = "Stop"
$rootDir = Split-Path -Parent $PSScriptRoot
$csc = Join-Path $env:WINDIR "Microsoft.NET\Framework64\v4.0.30319\csc.exe"

if (-not (Test-Path $csc)) {
  throw "未找到系统内置 C# 编译器: $csc"
}

$outExe = Join-Path $rootDir "PUBG Measure Distance.exe"
$icoPath = Join-Path $rootDir "app.ico"
$srcCs = Join-Path $PSScriptRoot "Launcher.cs"

& $csc /nologo /optimize+ /target:winexe /out:"$outExe" /win32icon:"$icoPath" /r:System.Windows.Forms.dll /r:System.Drawing.dll "$srcCs"
Write-Host "编译成功 -> $outExe" -ForegroundColor Green
