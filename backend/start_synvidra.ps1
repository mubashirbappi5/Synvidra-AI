$ErrorActionPreference = "SilentlyContinue"
$BackendDir = "d:\bappi\Project\Synvidra AI\backend"
$LogDir = Join-Path $BackendDir "logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null

# Stop any previous instances
Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue | Stop-Process -Force
Get-NetTCPConnection -LocalPort 8001 -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
}

$UvicornExe = Join-Path $BackendDir ".venv\Scripts\uvicorn.exe"
$CloudflaredExe = Join-Path $BackendDir "cloudflared.exe"
$UvicornOut = Join-Path $LogDir "uvicorn.log"
$UvicornErr = Join-Path $LogDir "uvicorn.err.log"
$TunnelLog = Join-Path $LogDir "cloudflared.log"
$UrlFile = Join-Path $LogDir "current_url.txt"

# Start FastAPI backend silently
Start-Process -FilePath $UvicornExe `
    -ArgumentList "api_main:app", "--app-dir", "`"$BackendDir`"", "--host", "127.0.0.1", "--port", "8001" `
    -WorkingDirectory $BackendDir `
    -WindowStyle Hidden `
    -RedirectStandardOutput $UvicornOut `
    -RedirectStandardError $UvicornErr

Start-Sleep -Seconds 3

# Start Cloudflare Tunnel silently
Remove-Item $TunnelLog -Force -ErrorAction SilentlyContinue
Start-Process -FilePath $CloudflaredExe `
    -ArgumentList "tunnel", "--url", "http://127.0.0.1:8001", "--logfile", "`"$TunnelLog`"" `
    -WorkingDirectory $BackendDir `
    -WindowStyle Hidden

# Wait briefly and save the generated trycloudflare URL
for ($i = 0; $i -lt 20; $i++) {
    Start-Sleep -Seconds 1
    if (Test-Path $TunnelLog) {
        $match = Select-String -Path $TunnelLog -Pattern "https://[a-zA-Z0-9-]+\.trycloudflare\.com" | Select-Object -First 1
        if ($match) {
            $match.Matches[0].Value | Set-Content -Path $UrlFile -Encoding UTF8
            break
        }
    }
}
