# Start PostgreSQL 17.12, FastAPI Backend, and Vite Frontend for MindCare AI
$pgCtl = "C:\Users\praju\AppData\Local\MindCarePostgres\pgsql\bin\pg_ctl.exe"
$pgData = "C:\Users\praju\AppData\Local\MindCarePostgres\data"
$pgLog = "C:\Users\praju\AppData\Local\MindCarePostgres\postgres.log"

if (Test-Path $pgCtl) {
  Write-Host "Starting local PostgreSQL 17.12..."
  & $pgCtl -D $pgData -l $pgLog -o "-p 5432 -h 127.0.0.1" start
}

Write-Host "Starting FastAPI backend (http://127.0.0.1:8000)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; backend\.venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000"

Write-Host "Starting Vite frontend (http://127.0.0.1:5173)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; npm.cmd run dev -- --host 127.0.0.1 --port 5173"
