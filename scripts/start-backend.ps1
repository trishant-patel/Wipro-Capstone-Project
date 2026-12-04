# Start all SkillConnect backend microservices in separate PowerShell windows
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root "backend"

Write-Host "Starting SkillConnect Backend Microservices..." -ForegroundColor Cyan

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; mvn -pl auth-service spring-boot:run"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; mvn -pl course-service spring-boot:run"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; mvn -pl enrollment-service spring-boot:run"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; mvn -pl api-gateway spring-boot:run"

Write-Host "All 4 services launched:" -ForegroundColor Green
Write-Host "  - Auth Service:       http://localhost:8081"
Write-Host "  - Course Service:     http://localhost:8082"
Write-Host "  - Enrollment Service: http://localhost:8083"
Write-Host "  - API Gateway:        http://localhost:8080"
