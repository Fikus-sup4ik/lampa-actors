# Копіює проєкт (разом з .env і базою підписок) на VPS і запускає встановлення.
# Використання (PowerShell, з папки проєкту):
#   .\deploy\upload.ps1 -Server 1.2.3.4            # користувач root
#   .\deploy\upload.ps1 -Server 1.2.3.4 -User ubuntu
# Пароль або ключ SSH вводите самі, коли ssh попросить.
param(
    [Parameter(Mandatory = $true)][string]$Server,
    [string]$User = 'root',
    [string]$RemoteDir = 'lampa-actors'
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path .env)) { throw 'Немає файлу .env у папці проєкту' }

# база підписок з локального сервера -> data/actors.db (переїде разом з прив'язками пристроїв)
$staging = Join-Path $env:TEMP 'lampa-actors-upload'
if (Test-Path $staging) { Remove-Item -Recurse -Force $staging }
New-Item -ItemType Directory -Force $staging | Out-Null
$archive = Join-Path $staging 'lampa-actors.tar.gz'

$items = @('plugin', 'server', 'deploy', 'docker-compose.yml', 'Caddyfile', '.dockerignore', '.env', '.env.example', 'README.md')
tar -czf $archive --exclude=node_modules --exclude=server/dist --exclude=server/data --exclude=.git @items
if (Test-Path server/data/actors.db) {
    New-Item -ItemType Directory -Force (Join-Path $staging 'data') | Out-Null
    Copy-Item server/data/actors.db (Join-Path $staging 'data/actors.db')
    tar -C $staging -czf (Join-Path $staging 'data.tar.gz') data
}

$target = "$User@$Server"
ssh $target "mkdir -p ~/$RemoteDir"
scp $archive "${target}:~/$RemoteDir/"
if (Test-Path (Join-Path $staging 'data.tar.gz')) { scp (Join-Path $staging 'data.tar.gz') "${target}:~/$RemoteDir/" }

$sudo = if ($User -eq 'root') { '' } else { 'sudo ' }
ssh -t $target "cd ~/$RemoteDir && tar -xzf lampa-actors.tar.gz && rm lampa-actors.tar.gz && ( [ -f data.tar.gz ] && [ ! -f data/actors.db ] && tar -xzf data.tar.gz; rm -f data.tar.gz ) && ${sudo}bash deploy/setup-vps.sh"
Remove-Item -Recurse -Force $staging
