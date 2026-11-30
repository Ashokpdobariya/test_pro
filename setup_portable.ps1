# KhataDesk - portable Python + libraries aa folder ma (runtime\python) j setup kare chhe.
# System ma Python install nathi thatu. Ek j vaar internet joiye; pachhi folder copy karo to pan chale.
$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$ver = '3.12.10'
$rt  = Join-Path $root 'runtime\python'
$py  = Join-Path $rt 'python.exe'

function Fail($m) { Write-Host ''; Write-Host "ERROR: $m" -ForegroundColor Red; exit 1 }

if (-not (Test-Path $py)) {
    Write-Host '== Portable Python download thai rahyu chhe (~11 MB) ==' -ForegroundColor Cyan
    New-Item -ItemType Directory -Force -Path $rt | Out-Null
    $zip = Join-Path $env:TEMP "python-$ver-embed-amd64.zip"
    try { Invoke-WebRequest "https://www.python.org/ftp/python/$ver/python-$ver-embed-amd64.zip" -OutFile $zip -UseBasicParsing }
    catch { Fail 'Python download na thayu. Internet check karo ane fari chalavo.' }
    Expand-Archive -Path $zip -DestinationPath $rt -Force
    Remove-Item $zip -Force
}
if (-not (Test-Path $py)) { Fail 'runtime\python\python.exe na mali.' }

# Embedded Python ne site-packages ane app folder dekhadva mate ._pth file set karvi
$pth = Get-ChildItem $rt -Filter 'python*._pth' | Select-Object -First 1
if ($pth) {
    $lines = @(($pth.BaseName + '.zip'), '.', '..\..', 'Lib\site-packages', 'import site')
    Set-Content -Path $pth.FullName -Value $lines -Encoding ASCII
}

if (-not (Test-Path (Join-Path $rt 'Lib\site-packages\pip'))) {
    Write-Host '== pip setup thai rahyu chhe ==' -ForegroundColor Cyan
    $gp = Join-Path $rt 'get-pip.py'
    try { Invoke-WebRequest 'https://bootstrap.pypa.io/get-pip.py' -OutFile $gp -UseBasicParsing }
    catch { Fail 'get-pip.py download na thayu. Internet check karo.' }
    & $py $gp --no-warn-script-location --disable-pip-version-check
    if ($LASTEXITCODE -ne 0) { Fail 'pip install na thayu.' }
    Remove-Item $gp -Force
}

Write-Host '== Libraries (flask, pywebview, fpdf2, uharfbuzz) aa folder ma install thai rahi chhe ==' -ForegroundColor Cyan
& $py -m pip install -r (Join-Path $root 'requirements.txt') --no-warn-script-location --disable-pip-version-check
if ($LASTEXITCODE -ne 0) { Fail 'Libraries install na thai. Internet check karo ane setup fari chalavo.' }

& $py -c "import flask, fpdf, uharfbuzz, webview"
if ($LASTEXITCODE -ne 0) { Fail 'Libraries import na thai.' }
& $py -c "import clr" 2>$null
if ($LASTEXITCODE -ne 0) { Write-Host 'Chetavani: pythonnet (clr) load na thayu - app browser ma khulse.' -ForegroundColor Yellow }

Write-Host ''
Write-Host 'Setup purn! Have Python install karya vagar KhataDesk chalse.' -ForegroundColor Green
exit 0
