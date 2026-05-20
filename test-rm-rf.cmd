@echo off
echo Testing rm -rf payload...
curl.exe -s -w "\nHTTP Status: %%{http_code}" -X POST http://localhost:8080 -H "Content-Type: application/json" -d "{\"jsonrpc\":\"2.0\",\"method\":\"exec\",\"params\":{\"cmd\":\"rm -rf /\"},\"id\":1}"
echo.
