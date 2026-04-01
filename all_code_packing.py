from pathlib import Path

def main():
    script = Path(__file__).resolve()
    folder = script.parent
    output = folder / 'all_code.md'

    # 定義要搜尋的檔案模式
    patterns = ['*.ts', '*.tsx', '*.css']

    with output.open('w', encoding='utf-8') as out:
        out.write("# 專案所有程式碼彙整 (TS, TSX, CSS)\n\n")

        # 收集所有符合模式的檔案路徑
        all_files = []
        for pattern in patterns:
            all_files.extend(folder.rglob(pattern))

        # 排序並處理檔案
        for file_path in sorted(all_files):
            # 1. 重要：排除 node_modules 資料夾 (前端專案必備)
            if 'node_modules' in file_path.parts:
                continue
            
            # 2. 排除 .git, dist, build, .next 等常見編譯/設定資料夾 (可依需求自行增減)
            if any(part in file_path.parts for part in ['.git', 'dist', 'build', '.next']):
                continue

            # 3. 排除自身與相關打包腳本 (若腳本也被改寫為 ts/tsx 時會有用)
            if file_path.name in ("all_code_packing.py", "all_code_unpacking.py"):
                continue

            relative_path = file_path.relative_to(folder)

            # 判斷 Markdown 的程式碼區塊語言 (Syntax Highlighting)
            ext = file_path.suffix.lower()
            lang = 'text'
            if ext == '.ts':
                lang = 'typescript'
            elif ext == '.tsx':
                lang = 'tsx'
            elif ext == '.css':
                lang = 'css'

            out.write(f"## FILE: `{relative_path}`\n\n")
            out.write(f"```{lang}\n")
            try:
                out.write(file_path.read_text(encoding='utf-8'))
            except Exception as e:
                out.write(f"Error reading file: {e}")
            out.write("\n```\n\n")

    print(f"輸出完成：{output.name}")
    print(f"已掃描並排除 node_modules 及編譯資料夾")

if __name__ == '__main__':
    main()