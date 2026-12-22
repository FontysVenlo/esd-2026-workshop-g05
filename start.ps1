# starts the GraphQL Workshop on Windows: docker, the containers, then the game in the browser.
# start.cmd calls this. "start.cmd stop" stops everything again.
param([string]$Command = "")

Set-Location $PSScriptRoot
$GameUrl = "http://localhost:3001"

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Host "Docker is not installed. Get Docker Desktop here: https://www.docker.com/products/docker-desktop/"
  exit 1
}

if ($Command -eq "stop") {
  docker compose down
  Write-Host "Stopped."
  exit 0
}

# start docker desktop if the engine isn't running yet, then wait for it (2 minutes max)
docker info *> $null
if ($LASTEXITCODE -ne 0) {
  $desktop = Join-Path $env:ProgramFiles "Docker\Docker\Docker Desktop.exe"
  if (Test-Path $desktop) {
    Write-Host "Starting Docker Desktop..."
    Start-Process $desktop
  }
  Write-Host -NoNewline "Waiting for Docker"
  $tries = 0
  do {
    Start-Sleep -Seconds 2
    Write-Host -NoNewline "."
    $tries++
    docker info *> $null
  } while ($LASTEXITCODE -ne 0 -and $tries -lt 60)
  Write-Host ""
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Docker didn't start within 2 minutes. Start Docker Desktop by hand, then run start.cmd again."
    exit 1
  }
}

Write-Host "Building and starting the game (the first time takes a few minutes)..."
docker compose up -d --build
if ($LASTEXITCODE -ne 0) {
  Write-Host ""
  Write-Host "Could not start the containers."
  Write-Host "- Is port 3001 or 4000 already in use? Stop the other program, then try again."
  Write-Host "- The first build needs internet to download the base images."
  exit 1
}

# nginx needs a moment after "up", otherwise the browser shows an error page
Write-Host -NoNewline "Waiting for the game"
$up = $false
for ($i = 0; $i -lt 60 -and -not $up; $i++) {
  try {
    Invoke-WebRequest -Uri $GameUrl -UseBasicParsing -TimeoutSec 2 | Out-Null
    $up = $true
  } catch {
    Write-Host -NoNewline "."
    Start-Sleep -Seconds 1
  }
}
Write-Host ""
if (-not $up) {
  Write-Host "The game doesn't answer. Check the logs with: docker compose logs game"
  exit 1
}

Start-Process $GameUrl

Write-Host ""
Write-Host "The game runs on $GameUrl"
Write-Host "Stop it with: start.cmd stop"
