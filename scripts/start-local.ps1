$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$dataDir = Join-Path $root "data"

if (-not (Test-Path $dataDir)) {
    New-Item -ItemType Directory -Path $dataDir | Out-Null
}

Write-Host "Starting SkillConnect in Local Mode (No MySQL password required)..." -ForegroundColor Cyan

$envBlock = "`$env:SKILLCONNECT_DATA_DIR = '$dataDir'"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "$envBlock; cd '$backend'; mvn -pl auth-service spring-boot:run '-Dspring-boot.run.profiles=local'"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "$envBlock; cd '$backend'; mvn -pl course-service spring-boot:run '-Dspring-boot.run.profiles=local'"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "$envBlock; cd '$backend'; mvn -pl enrollment-service spring-boot:run '-Dspring-boot.run.profiles=local'"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; mvn -pl api-gateway spring-boot:run"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; npm run dev"

Write-Host "`nAll services and frontend are starting!" -ForegroundColor Green
Write-Host "Wait ~25 seconds for the backend windows to finish loading, then open:" -ForegroundColor Yellow
Write-Host "  http://localhost:5173" -ForegroundColor White
