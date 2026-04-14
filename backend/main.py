import sys
import os

# 强制关闭所有代理
os.environ["HTTP_PROXY"] = ""
os.environ["HTTPS_PROXY"] = ""
os.environ["NO_PROXY"] = "*"
# Ensure backend directory is on the path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.students import router as students_router
from routes.chat import router as chat_router
from routes.progress import router as progress_router
from routes.reports import router as reports_router

app = FastAPI(title="Study Assistant API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "app://*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(students_router)
app.include_router(chat_router)
app.include_router(progress_router)
app.include_router(reports_router)


@app.get("/api/health")
@app.head("/api/health")
def health_check():
    return {"status": "ok"}

# if __name__ == "__main__":
#     import uvicorn
#
#     # 处理 PyInstaller 打包后的资源路径
#     def resource_path(relative_path):
#         """获取资源文件的绝对路径，支持开发和 PyInstaller 打包环境"""
#         try:
#             # PyInstaller 会将文件解压到临时目录，sys._MEIPASS 指向该目录
#             base_path = sys._MEIPASS
#         except AttributeError:
#             base_path = os.path.abspath(".")
#         return os.path.join(base_path, relative_path)
#
#     # 加载 .env 文件（如果存在）
#     from dotenv import load_dotenv
#     dotenv_path = resource_path('.env')
#     if os.path.exists(dotenv_path):
#         load_dotenv(dotenv_path)
#
#     # 启动服务
#     uvicorn.run(
#         "main:app",          # 注意：如果你的文件不叫 main.py，请相应修改
#         host="127.0.0.1",    # 只监听本地，由 Electron 转发请求
#         port=8000,
#         reload=False,        # 生产环境必须禁用热重载
#         workers=1
#     )
