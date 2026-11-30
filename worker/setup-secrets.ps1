# Одноразове налаштування секретів для Cloudflare Worker і GitHub Actions.
# Запуск (PowerShell):  C:\Users\Administrator\lampa-actors\worker\setup-secrets.ps1
#
# Що робить:
#   1. Бере BOT_TOKEN і TRAKT_CLIENT_ID з ..\.env (у коді їх немає).
#   2. Генерує два випадкові ключі: WEBHOOK_SECRET (підпис запитів Telegram) і INTERNAL_SECRET (доступ GitHub).
#   3. Кладе секрети в Cloudflare (wrangler secret put) і в GitHub (gh secret set).
#   4. Підключає бота до Worker: webhook, команди, кнопка «Мої актори», опис.
# Значення секретів на екран не виводяться.

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$workerDir = $PSScriptRoot
$repo = 'Fikus-sup4ik/lampa-actors'
$workerUrl = 'https://lampa-actors.historylampic.workers.dev'

function Read-EnvValue([string]$name) {
    $line = Get-Content (Join-Path $root '.env') -Encoding UTF8 | Where-Object { $_ -match "^\s*$name\s*=" } | Select-Object -Last 1
    if (-not $line) { return '' }
    return ($line -replace "^\s*$name\s*=\s*", '').Trim().Trim('"')
}

function New-RandomSecret {
    $bytes = New-Object byte[] 32
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    return ([Convert]::ToBase64String($bytes) -replace '[+/=]', '')
}

$botToken = Read-EnvValue 'BOT_TOKEN'
$trakt = Read-EnvValue 'TRAKT_CLIENT_ID'
if ($botToken -notmatch '^\d+:[A-Za-z0-9_-]{30,}$') { throw 'BOT_TOKEN у .env не схожий на токен бота' }
if (-not $trakt) { throw 'TRAKT_CLIENT_ID у .env порожній' }

$webhookSecret = New-RandomSecret
$internalSecret = New-RandomSecret

Write-Host '1/3 Cloudflare: записую секрети Worker...' -ForegroundColor Cyan
Push-Location $workerDir
# усі секрети одним JSON-файлом (точні значення, без переносів рядка); файл одразу видаляється
$tmp = Join-Path $env:TEMP ('lampa-actors-secrets-' + [guid]::NewGuid().ToString() + '.json')
try {
    $json = @{ BOT_TOKEN = $botToken; TRAKT_CLIENT_ID = $trakt; WEBHOOK_SECRET = $webhookSecret; INTERNAL_SECRET = $internalSecret } | ConvertTo-Json -Compress
    [System.IO.File]::WriteAllText($tmp, $json, (New-Object System.Text.UTF8Encoding $false))
    npx wrangler secret bulk $tmp | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'wrangler secret bulk не вдався' }
    Write-Host '   OK  BOT_TOKEN, TRAKT_CLIENT_ID, WEBHOOK_SECRET, INTERNAL_SECRET'
} finally {
    if (Test-Path $tmp) { Remove-Item -Force $tmp }
    Pop-Location
}

Write-Host '2/3 GitHub: записую секрети Actions...' -ForegroundColor Cyan
gh secret set WORKER_URL --body $workerUrl -R $repo | Out-Null
gh secret set INTERNAL_SECRET --body $internalSecret -R $repo | Out-Null
gh secret set BOT_TOKEN --body $botToken -R $repo | Out-Null
gh secret set TRAKT_CLIENT_ID --body $trakt -R $repo | Out-Null
Write-Host '   OK  WORKER_URL, INTERNAL_SECRET, BOT_TOKEN, TRAKT_CLIENT_ID'

Write-Host '3/3 Підключаю бота до Worker (webhook, меню, команди)...' -ForegroundColor Cyan
# секрети Worker застосовуються кілька секунд — кілька спроб
$res = $null
for ($i = 1; $i -le 6 -and -not $res; $i++) {
    Start-Sleep -Seconds 5
    try { $res = Invoke-RestMethod -Method Post -Uri "$workerUrl/internal/setup" -Headers @{ Authorization = "Bearer $internalSecret" } }
    catch { Write-Host "   очікую застосування секретів... ($i/6)" }
}
if (-not $res) { throw 'Worker не прийняв ключ. Запустіть файл ще раз.' }
$res.PSObject.Properties | ForEach-Object { Write-Host ('   {0,-12} {1}' -f $_.Name, $_.Value) }

Write-Host ''
Write-Host 'Готово. Відкрийте бота в Telegram і натисніть «Почати».' -ForegroundColor Green
