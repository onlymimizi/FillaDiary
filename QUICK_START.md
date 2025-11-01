# 数字孝心日志小程序 - 快速开始指南

## 🚀 快速启动

### 方法一：Windows用户
```bash
# 双击运行启动脚本
start.bat
```

### 方法二：Mac/Linux用户
```bash
# 给脚本执行权限并运行
chmod +x start.sh
./start.sh
```

## 📋 环境要求

- **Node.js**: 16.0.0 或更高版本
- **MongoDB**: 4.4 或更高版本
- **微信开发者工具**: 最新版本

## ⚙️ 配置步骤

### 1. 后端配置
编辑 `backend/.env` 文件：
```env
# 数据库配置
MONGODB_URI=mongodb://localhost:27017/filial_diary

# JWT配置
JWT_SECRET=your_super_secret_key_here

# 微信小程序配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret
```

### 2. 小程序配置
1. 用微信开发者工具打开 `miniprogram` 目录
2. 在 `project.config.json` 中配置你的小程序 AppID
3. 修改 `miniprogram/app.js` 中的 API 地址：
```javascript
globalData: {
  baseUrl: 'http://localhost:3000/api'  // 开发环境
}
```

### 3. 域名配置（开发环境）
在小程序后台添加开发域名：
- request合法域名: `http://localhost:3000`

## 🏃‍♂️ 开始开发

### 后端开发
```bash
cd backend
npm install
npm run dev  # 启动开发服务器
```

### 前端开发
1. 使用微信开发者工具打开 `miniprogram` 目录
2. 点击"编译"按钮预览小程序
3. 修改代码后自动重新编译

## 📱 功能预览

### 已完成功能
- ✅ 微信授权登录
- ✅ 用户信息管理
- ✅ 首页仪表板
- ✅ 基础页面结构

### 开发中功能
- 🚧 日志记录系统
- 🚧 孝心指数计算
- 🚧 数据可视化图表
- 🚧 勋章系统
- 🚧 排行榜功能

## 🔧 常用命令

### 后端服务
```bash
# 启动开发服务器
npm run dev

# 启动生产服务器
npm start

# 查看日志
pm2 logs filial-diary-backend

# 重启服务
pm2 restart filial-diary-backend
```

### 数据库操作
```bash
# 连接MongoDB
mongo

# 查看数据库
show dbs

# 使用项目数据库
use filial_diary

# 查看集合
show collections
```

## 🐛 常见问题

### Q: 后端服务启动失败
A: 检查以下几点：
1. Node.js 版本是否符合要求
2. MongoDB 是否正在运行
3. 端口 3000 是否被占用
4. 环境变量是否正确配置

### Q: 小程序请求失败
A: 检查以下几点：
1. 后端服务是否正常运行
2. API 地址配置是否正确
3. 小程序后台是否配置了合法域名
4. 网络连接是否正常

### Q: 微信授权失败
A: 检查以下几点：
1. AppID 和 AppSecret 是否正确
2. 小程序是否已审核通过（开发环境除外）
3. 用户是否已取消授权

## 📚 文档导航

- [开发文档](docs/development.md) - 详细的开发指南
- [部署指南](docs/deployment.md) - 生产环境部署
- [项目总结](项目总结.md) - 项目概况和成果

## 🤝 联系支持

如遇到问题，请：
1. 查看上述常见问题
2. 检查相关文档
3. 联系开发团队

## 🎉 开始你的孝心之旅

现在你已经准备好开始开发了！这个项目不仅是一个技术实践，更是一个传递孝道文化的平台。让我们一起用技术帮助更多人培养孝心习惯，增进家庭和谐。

**记住：代码的温度，来自对生活的热爱。** ❤️