# 数字孝心日志小程序部署指南

## 部署概述

本文档详细说明了如何部署数字孝心日志小程序的前端和后端服务。

## 前置要求

### 软件要求
- Node.js 16.0.0 或更高版本
- MongoDB 4.4 或更高版本
- Git
- 微信开发者工具

### 硬件要求
- 服务器: 2核心4GB内存（最低配置）
- 存储: 20GB SSD
- 网络: 5Mbps带宽

## 后端部署

### 1. 服务器环境配置

#### 安装Node.js
```bash
# 使用nvm安装Node.js
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18
```

#### 安装MongoDB
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install -y mongodb

# CentOS/RHEL
sudo yum install -y mongodb

# macOS
brew install mongodb-community
```

#### 启动MongoDB
```bash
# 启动MongoDB服务
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 2. 项目部署

#### 克隆项目
```bash
git clone https://github.com/your-repo/FilialDiary.git
cd FilialDiary/backend
```

#### 安装依赖
```bash
npm install --production
```

#### 配置环境变量
```bash
# 复制环境变量模板
cp .env.example .env

# 编辑环境变量
nano .env
```

环境变量配置示例：
```env
# 数据库配置
MONGODB_URI=mongodb://localhost:27017/filial_diary

# JWT配置
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# 微信小程序配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret

# 服务器配置
PORT=3000
NODE_ENV=production

# 文件上传配置
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

# 加密配置
ENCRYPTION_KEY=your_32_character_encryption_key

# 日志配置
LOG_LEVEL=info
LOG_FILE=./logs/app.log
```

#### 创建必要目录
```bash
mkdir -p logs uploads
chmod 755 uploads
```

### 3. 使用PM2管理进程

#### 安装PM2
```bash
npm install -g pm2
```

#### 创建PM2配置文件
```bash
# 创建ecosystem.config.js
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'filial-diary-backend',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
EOF
```

#### 启动应用
```bash
# 启动应用
pm2 start ecosystem.config.js

# 保存PM2配置
pm2 save

# 设置开机自启
pm2 startup
```

### 4. 配置Nginx反向代理

#### 安装Nginx
```bash
sudo apt-get install nginx
```

#### 配置Nginx
```bash
# 创建配置文件
sudo nano /etc/nginx/sites-available/filial-diary
```

Nginx配置示例：
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 重定向到HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL证书配置
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;

    # 安全配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # API代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 静态文件服务
    location /uploads {
        alias /path/to/your/project/backend/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
}
```

#### 启用站点
```bash
# 启用站点
sudo ln -s /etc/nginx/sites-available/filial-diary /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启Nginx
sudo systemctl restart nginx
```

## 前端部署

### 1. 微信小程序配置

#### 1. 注册小程序账号
1. 访问 [微信公众平台](https://mp.weixin.qq.com/)
2. 注册小程序账号
3. 完成实名认证

#### 2. 配置小程序信息
1. 登录小程序后台
2. 设置小程序基本信息（名称、图标、描述）
3. 配置小程序类目（工具 > 生活助手）

#### 3. 配置服务器域名
在小程序后台设置以下域名：
- **request合法域名**: `https://your-domain.com`
- **uploadFile合法域名**: `https://your-domain.com`
- **downloadFile合法域名**: `https://your-domain.com`

### 2. 小程序代码配置

#### 配置AppID
编辑 `project.config.json`：
```json
{
  "appid": "your_miniprogram_appid",
  "projectname": "FilialDiary",
  // ... 其他配置
}
```

#### 配置API地址
编辑 `miniprogram/app.js`：
```javascript
App({
  globalData: {
    baseUrl: 'https://your-domain.com/api', // 生产环境API地址
    // ... 其他配置
  }
})
```

### 3. 小程序发布

#### 使用微信开发者工具
1. 打开微信开发者工具
2. 导入项目（选择miniprogram目录）
3. 配置AppID
4. 预览和调试
5. 上传代码

#### 提交审核
1. 在小程序后台点击"版本管理"
2. 选择"开发版本"提交审核
3. 填写版本信息和功能说明
4. 提交审核

#### 发布上线
审核通过后，点击"全量发布"即可上线。

## 数据库初始化

### 1. 创建数据库
```javascript
// 连接到MongoDB
mongo

// 创建数据库和集合
use filial_diary

// 创建管理员用户
db.createUser({
  user: "admin",
  pwd: "your_password",
  roles: ["readWrite", "dbAdmin"]
})
```

### 2. 初始化勋章数据
```javascript
// 插入默认勋章数据
db.medals.insertMany([
  {
    type: "beginner",
    name: "孝心新手",
    description: "连续记录7天",
    icon: "/images/medals/beginner.png",
    requirement: { consecutiveDays: 7 },
    color: "#FFD700",
    isActive: true,
    createdAt: new Date()
  },
  {
    type: "intermediate",
    name: "孝心达人",
    description: "连续记录30天",
    icon: "/images/medals/intermediate.png",
    requirement: { consecutiveDays: 30 },
    color: "#C0C0C0",
    isActive: true,
    createdAt: new Date()
  }
]);
```

## 监控和维护

### 1. 日志监控
```bash
# 查看PM2日志
pm2 logs filial-diary-backend

# 查看Nginx日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# 查看MongoDB日志
sudo tail -f /var/log/mongodb/mongod.log
```

### 2. 性能监控
```bash
# 查看PM2状态
pm2 monit

# 查看系统资源
htop
df -h
free -m
```

### 3. 备份策略

#### 数据库备份
```bash
# 创建备份脚本
cat > backup.sh << EOF
#!/bin/bash
DATE=\$(date +%Y%m%d_%H%M%S)
mongodump --db filial_diary --out /backup/\$DATE
tar -czf /backup/filial_diary_\$DATE.tar.gz /backup/\$DATE
rm -rf /backup/\$DATE
# 删除7天前的备份
find /backup -name "filial_diary_*.tar.gz" -mtime +7 -delete
EOF

chmod +x backup.sh

# 添加到crontab（每天凌晨2点备份）
echo "0 2 * * * /path/to/backup.sh" | crontab -
```

#### 文件备份
```bash
# 备份上传的文件
rsync -av /path/to/project/backend/uploads/ /backup/uploads/
```

## 安全配置

### 1. 防火墙配置
```bash
# 配置UFW防火墙
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw deny 27017  # 禁止外部访问MongoDB
```

### 2. SSL证书配置
推荐使用Let's Encrypt免费SSL证书：
```bash
# 安装Certbot
sudo apt-get install certbot python3-certbot-nginx

# 获取SSL证书
sudo certbot --nginx -d your-domain.com

# 自动续期
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

## 故障排除

### 常见问题

#### 1. 数据库连接失败
- 检查MongoDB服务状态
- 验证连接字符串
- 检查防火墙配置

#### 2. 小程序请求失败
- 检查域名配置
- 验证SSL证书
- 查看Nginx错误日志

#### 3. 文件上传失败
- 检查上传目录权限
- 验证文件大小限制
- 查看磁盘空间

### 日志分析
```bash
# 分析错误日志
grep -i error /path/to/logs/app.log

# 监控实时日志
tail -f /path/to/logs/app.log | grep ERROR
```

## 性能优化建议

1. **数据库优化**
   - 创建适当的索引
   - 定期清理过期数据
   - 使用数据库连接池

2. **服务器优化**
   - 启用Gzip压缩
   - 配置CDN加速
   - 使用负载均衡

3. **小程序优化**
   - 控制包大小
   - 优化图片资源
   - 使用分包加载

## 联系支持

如果在部署过程中遇到问题，请联系技术支持团队。