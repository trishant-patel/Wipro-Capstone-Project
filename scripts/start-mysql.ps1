$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

$dbPass = $env:DB_PASSWORD
if ([string]::IsNullOrWhiteSpace($dbPass)) {
    $secure = Read-Host "Enter your MySQL root password" -AsSecureString
    $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try {
        $dbPass = [Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
    }
}

Write-Host "Starting SkillConnect with MySQL..." -ForegroundColor Cyan

$envBlock = "`$env:DB_PASSWORD = '$($dbPass.Replace("'", "''"))'"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "$envBlock; cd '$backend'; mvn -pl auth-service spring-boot:run"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "$envBlock; cd '$backend'; mvn -pl course-service spring-boot:run"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "$envBlock; cd '$backend'; mvn -pl enrollment-service spring-boot:run"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backend'; mvn -pl api-gateway spring-boot:run"
Start-Sleep -Seconds 2

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontend'; npm run dev"

Write-Host "`nAll 4 backend microservices (MySQL) and React frontend are starting!" -ForegroundColor Green
Write-Host "Wait ~25 seconds for the backend windows to finish loading, then open:" -ForegroundColor Yellow
Write-Host "  http://localhost:5173" -ForegroundColor White
