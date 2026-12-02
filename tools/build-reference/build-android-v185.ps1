$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
$sourceRoot = Join-Path $PSScriptRoot 'preview-app-v185'
$toolsRoot = Join-Path $PSScriptRoot 'android-tools\build-tools-ready\android-15'
$platformJar = Join-Path $PSScriptRoot 'android-tools\platform\android-35\android.jar'
$buildRoot = Join-Path $PSScriptRoot 'apk-build-v185'
$delivery = Join-Path $taskRoot 'outputs'
New-Item -ItemType Directory -Force -Path $buildRoot,(Join-Path $buildRoot 'classes'),(Join-Path $buildRoot 'dex'),$delivery | Out-Null
function Checked { param([string]$Executable,[string[]]$Arguments) & $Executable @Arguments; if ($LASTEXITCODE -ne 0) { throw "Build step failed: $Executable" } }
Checked (Join-Path $toolsRoot 'aapt.exe') @('package','-f','-M',(Join-Path $sourceRoot 'AndroidManifest.xml'),'-S',(Join-Path $sourceRoot 'res'),'-A',(Join-Path $sourceRoot 'assets'),'-I',$platformJar,'-F',(Join-Path $buildRoot 'unsigned.apk'))
$nativeSources = @(Get-ChildItem -LiteralPath (Join-Path $sourceRoot 'src') -Recurse -Filter '*.java' | ForEach-Object { $_.FullName })
Checked 'javac.exe' (@('-J-Xmx256m','--release','8','-encoding','UTF-8','-classpath',$platformJar,'-d',(Join-Path $buildRoot 'classes')) + $nativeSources)
Checked 'python.exe' @((Join-Path $PSScriptRoot 'package-apk-v185.py'),'classes')
Checked 'java.exe' @('-Xmx384m','-cp',(Join-Path $toolsRoot 'lib\d8.jar'),'com.android.tools.r8.D8','--min-api','26','--lib',$platformJar,'--output',(Join-Path $buildRoot 'dex'),(Join-Path $buildRoot 'classes.jar'))
Checked 'python.exe' @((Join-Path $PSScriptRoot 'package-apk-v185.py'),'dex')
Checked (Join-Path $toolsRoot 'zipalign.exe') @('-f','-p','4',(Join-Path $buildRoot 'unsigned.apk'),(Join-Path $buildRoot 'aligned.apk'))
$signingKey = Join-Path $PSScriptRoot 'android-tools\manman-personal.p12'
if (!(Test-Path -LiteralPath $signingKey)) { throw 'Original signing key missing; stopped without creating a new identity.' }
$apk = Join-Path $delivery 'Zhuhai-ManMan-1.8.5-travel-easyspend.apk'
Checked 'java.exe' @('-Xmx192m','-jar',(Join-Path $toolsRoot 'lib\apksigner.jar'),'sign','--ks',$signingKey,'--ks-key-alias','manman','--ks-pass','env:MM_KEYSTORE_PASSWORD','--key-pass','env:MM_KEYSTORE_PASSWORD','--v4-signing-enabled','false','--out',$apk,(Join-Path $buildRoot 'aligned.apk'))
Checked 'java.exe' @('-Xmx192m','-jar',(Join-Path $toolsRoot 'lib\apksigner.jar'),'verify','--verbose',$apk)
Checked (Join-Path $toolsRoot 'zipalign.exe') @('-c','-p','4',$apk)
Checked (Join-Path $toolsRoot 'aapt.exe') @('dump','badging',$apk)
Get-FileHash -LiteralPath $apk -Algorithm SHA256
