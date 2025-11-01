#!/bin/bash

# 数字孝心日志小程序启动脚本

echo "🚀 数字孝心日志小程序启动脚本"
echo "================================"

# 检查Node.js版本
echo "📋 检查环境..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 16+ 版本"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="16.0.0"

if ! node -e "process.exit(require('semver').gte('$NODE_VERSION', '$REQUIRED_VERSION') ? 0 : 1)" 2>/dev/null; then
    echo "❌ Node.js 版本过低，当前版本: $NODE_VERSION，需要: $REQUIRED_VERSION+"
    exit 1
fi

echo "✅ Node.js 版本: $NODE_VERSION"

# 检查MongoDB
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB 未安装，请确保 MongoDB 正在运行"
    echo "   可以访问 https://www.mongodb.com/ 下载安装"
else
    echo "✅ MongoDB 已安装"
fi

# 启动后端服务
echo ""
echo "🔧 启动后端服务..."

cd backend

# 检查依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装后端依赖..."
    npm install
fi

# 检查环境变量文件
if [ ! -f ".env" ]; then
    echo "📝 创建环境变量文件..."
    cp .env.example .env
    echo "⚠️  请编辑 backend/.env 文件，配置相关参数"
    echo "   - MONGODB_URI: 数据库连接地址"
    echo "   - JWT_SECRET: JWT密钥"
    echo "   - WECHAT_APP_ID: 微信小程序AppID"
    echo "   - WECHAT_APP_SECRET: 微信小程序密钥"
fi

# 创建必要目录
mkdir -p logs uploads

# 启动服务
echo "🚀 启动后端服务 (端口: 3000)..."
npm run dev &
BACKEND_PID=$!

cd ..

# 等待后端服务启动
sleep 3

# 检查后端服务状态
if curl -s http://localhost:3000/health > /dev/null; then
    echo "✅ 后端服务启动成功"
    echo "   API地址: http://localhost:3000"
    echo "   健康检查: http://localhost:3000/health"
else
    echo "❌ 后端服务启动失败，请检查错误信息"
fi

echo ""
echo "📱 前端小程序配置说明:"
echo "1. 使用微信开发者工具打开 miniprogram 目录"
echo "2. 在 project.config.json 中配置您的 AppID"
echo "3. 在 app.js 中修改 globalData.baseUrl 为: http://localhost:3000/api"
echo "4. 在小程序后台配置开发域名: http://localhost:3000"

echo ""
echo "🔍 开发工具推荐:"
echo "- API测试: Postman 或 Insomnia"
echo "- 数据库管理: MongoDB Compass"
echo "- 代码编辑: VS Code"

echo ""
echo "📚 开发文档:"
echo "- 项目文档: docs/development.md"
echo "- 部署指南: docs/deployment.md"

echo ""
echo "⭐ 项目已启动完成！"
echo "   后端服务: http://localhost:3000"
echo "   前端小程序: 请使用微信开发者工具打开 miniprogram 目录"
echo ""
echo "按 Ctrl+C 停止服务"

# 等待用户中断
trap 'echo ""; echo "🛑 正在停止服务..."; kill $BACKEND_PID; echo "✅ 服务已停止"; exit 0' INT

wait $BACKEND_PID