$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Write-Host "=== Running Backend JUnit & Mockito Tests ===" -ForegroundColor Cyan
Push-Location (Join-Path $root "backend")
mvn -B test
Pop-Location

Write-Host "`n=== Running Frontend Production Build ===" -ForegroundColor Cyan
Push-Location (Join-Path $root "frontend")
npm run build
Pop-Location

Write-Host "`nAll backend tests and frontend build passed." -ForegroundColor Green
