# allcode.ps1
# 將 src 資料夾下所有檔案的內容整合成一份文件
# 並在每個檔案間以 "----- FILE: .\src\<檔案路徑> -----" 分隔
# 支援繁體中文

# 設定編碼
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# 取得 src 資料夾下所有檔案（遞迴）
$srcPath = ".\src"
$files = Get-ChildItem -Path $srcPath -File -Recurse

# 檔案輸出結果
$output = ""

foreach ($file in $files) {
    $relativePath = $file.FullName.Substring((Get-Location).Path.Length + 1)
    $separator = "----- FILE: .\$relativePath -----"
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    $output += "$separator`n$content`n`n"
}

# 將結果輸出到檔案
$output | Out-File -FilePath "all_code_output.txt" -Encoding UTF8
