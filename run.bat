@echo off
echo 啟動 Vite 開發伺服器...
start cmd /k "npm run dev -- --host --port 3000"

timeout /t 3

echo 啟動 ngrok...
ngrok http 3000
