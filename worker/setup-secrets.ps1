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
try {
    foreach ($pair in @(@('BOT_TOKEN', $botToken), @('TRAKT_CLIENT_ID', $trakt), @('WEBHOOK_SECRET', $webhookSecret), @('INTERNAL_SECRET', $internalSecret))) {
        $pair[1] | npx wrangler secret put $pair[0] | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "wrangler secret put $($pair[0]) не вдався" }
        Write-Host "   OK  $($pair[0])"
    }
} finally { Pop-Location }

Write-Host '2/3 GitHub: записую секрети Actions...' -ForegroundColor Cyan
gh secret set WORKER_URL --body $workerUrl -R $repo | Out-Null
gh secret set INTERNAL_SECRET --body $internalSecret -R $repo | Out-Null
gh secret set BOT_TOKEN --body $botToken -R $repo | Out-Null
gh secret set TRAKT_CLIENT_ID --body $trakt -R $repo | Out-Null
Write-Host '   OK  WORKER_URL, INTERNAL_SECRET, BOT_TOKEN, TRAKT_CLIENT_ID'

Write-Host '3/3 Підключаю бота до Worker (webhook, меню, команди)...' -ForegroundColor Cyan
Start-Sleep -Seconds 5  # секрети Worker застосовуються кілька секунд
$res = Invoke-RestMethod -Method Post -Uri "$workerUrl/internal/setup" -Headers @{ Authorization = "Bearer $internalSecret" }
$res.PSObject.Properties | ForEach-Object { Write-Host ('   {0,-12} {1}' -f $_.Name, $_.Value) }

Write-Host ''
Write-Host 'Готово. Відкрийте бота в Telegram і натисніть «Почати».' -ForegroundColor Green
