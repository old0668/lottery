#!/usr/bin/env python3
"""
簡單的 HTTP 伺服器啟動腳本
用於解決瀏覽器本地檔案存取限制問題
"""

import http.server
import socketserver
import webbrowser
import os
import sys

def main():
    # 設定埠號
    PORT = 8000
    
    # 切換到腳本所在目錄
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # 建立伺服器
    Handler = http.server.SimpleHTTPRequestHandler
    
    try:
        with socketserver.TCPServer(("", PORT), Handler) as httpd:
            print(f"🚀 伺服器已啟動")
            print(f"📁 服務目錄: {os.getcwd()}")
            print(f"🌐 網址: http://localhost:{PORT}")
            print(f"🎮 遊戲網址: http://localhost:{PORT}/index.html")
            print(f"🧪 測試網址: http://localhost:{PORT}/test_photos.html")
            print("\n按 Ctrl+C 停止伺服器")
            print("-" * 50)
            
            # 自動開啟瀏覽器
            webbrowser.open(f'http://localhost:{PORT}/index.html')
            
            # 啟動伺服器
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n👋 伺服器已停止")
        sys.exit(0)
    except OSError as e:
        if e.errno == 48:  # Address already in use
            print(f"❌ 埠號 {PORT} 已被使用，請嘗試其他埠號")
            sys.exit(1)
        else:
            print(f"❌ 錯誤: {e}")
            sys.exit(1)

if __name__ == "__main__":
    main()
