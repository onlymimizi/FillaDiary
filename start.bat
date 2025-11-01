@echo off
chcp 65001 > nul

echo 🚀 数字孝心日志小程序启动脚本
echo ================================

echo 📋 检查环境...

REM 检查Node.js
node --version > nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js 未安装，请先安装 Node.js 16+ 版本
    echo    可以访问 https://nodejs.org/ 下载安装
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✅ Node.js 版本: %NODE_VERSION%

REM 检查MongoDB
mongod --version > nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB 未检查到，请确保 MongoDB 正在运行
    echo    可以访问 https://www.mongodb.com/ 下载安装
) else (
    echo ✅ MongoDB 已安装
)

echo.
echo 🔧 启动后端服务...

cd backend

REM 检查依赖
if not exist "node_modules" (
    echo 📦 安装后端依赖...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
)

REM 检查环境变量文件
if not exist ".env" (
    echo 📝 创建环境变量文件...
    copy .env.example .env
    echo ⚠️  请编辑 backend\.env 文件，配置相关参数
    echo    - MONGODB_URI: 数据库连接地址
    echo    - JWT_SECRET: JWT密钥
    echo    - WECHAT_APP_ID: 微信小程序AppID
    echo    - WECHAT_APP_SECRET: 微信小程序密钥
)

REM 创建必要目录
if not exist "logs" mkdir logs
if not exist "uploads" mkdir uploads

echo 🚀 启动后端服务 (端口: 3000)...
start "后端服务" cmd /k "npm run dev"

cd ..

echo 等待服务启动...
timeout /t 5 /nobreak > nul

echo.
echo 📱 前端小程序配置说明:
echo 1. 使用微信开发者工具打开 miniprogram 目录
echo 2. 在 project.config.json 中配置您的 AppID
echo 3. 在 app.js 中修改 globalData.baseUrl 为: http://localhost:3000/api
echo 4. 在小程序后台配置开发域名: http://localhost:3000

echo.
echo 🔍 开发工具推荐:
echo - API测试: Postman 或 Insomnia
echo - 数据库管理: MongoDB Compass
echo - 代码编辑: VS Code

echo.
echo 📚 开发文档:
echo - 项目文档: docs\development.md
echo - 部署指南: docs\deployment.md

echo.
echo ⭐ 项目启动完成！
echo    后端服务: http://localhost:3000
echo    前端小程序: 请使用微信开发者工具打开 miniprogram 目录
echo.
echo 按任意键打开API文档...
pause > nul

start http://localhost:3000/health

echo.
echo 🎉 开发环境已准备就绪！
echo    后端服务正在后台运行
echo    现在可以开始开发了
echo.
pause