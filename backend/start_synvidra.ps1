$ErrorActionPreference = "SilentlyContinue"
$BackendDir = "d:\bappi\Project\Synvidra AI\backend"
$LogDir = Join-Path $BackendDir "logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

$StaticDomain = "unsold-washhouse-tank.ngrok-free.dev"

# Stop any previous instances
Get-Process -Name "cloudflared", "ngrok" -ErrorAction SilentlyContinue | Stop-Process -Force
Get-NetTCPConnection -LocalPort 8001 -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
}

$UvicornExe = Join-Path $BackendDir ".venv\Scripts\uvicorn.exe"
$UvicornOut = Join-Path $LogDir "uvicorn.log"
$UvicornErr = Join-Path $LogDir "uvicorn.err.log"
$NgrokLog = Join-Path $LogDir "ngrok.log"
$NgrokErr = Join-Path $LogDir "ngrok.err.log"
$UrlFile = Join-Path $LogDir "current_url.txt"

# Start FastAPI backend silently
Start-Process -FilePath $UvicornExe `
    -ArgumentList "api_main:app", "--app-dir", "`"$BackendDir`"", "--host", "127.0.0.1", "--port", "8001" `
    -WorkingDirectory $BackendDir `
    -WindowStyle Hidden `
    -RedirectStandardOutput $UvicornOut `
    -RedirectStandardError $UvicornErr

Start-Sleep -Seconds 3

# Start permanent static ngrok tunnel silently
"https://$StaticDomain" | Set-Content -Path $UrlFile -Encoding UTF8
Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c", "ngrok http http://127.0.0.1:8001 --url=https://$StaticDomain --log=stdout" `
    -WorkingDirectory $BackendDir `
    -WindowStyle Hidden `
    -RedirectStandardOutput $NgrokLog `
    -RedirectStandardError $NgrokErr
