# 数字孝心日志小程序开发文档

## 项目概述

数字孝心日志小程序是一款帮助用户记录与父母通话、探访行为，生成孝心指数并通过数据可视化激励用户养成常态化孝心习惯的微信小程序。

## 技术架构

### 前端技术栈
- **框架**: 微信小程序原生开发
- **UI组件**: Vant Weapp
- **图表库**: ECharts for 微信小程序
- **开发语言**: WXML、WXSS、JavaScript

### 后端技术栈
- **运行环境**: Node.js
- **Web框架**: Express.js
- **数据库**: MongoDB
- **身份验证**: JWT
- **文件上传**: Multer
- **数据加密**: Crypto
- **日志系统**: Winston

### 数据安全
- 用户敏感信息加密存储
- JWT token身份验证
- HTTPS通信协议
- 数据库连接加密

## 项目结构

```
FilialDiary/
├── miniprogram/              # 小程序前端
│   ├── pages/               # 页面文件
│   │   ├── index/          # 首页
│   │   ├── login/          # 登录页
│   │   ├── profile/        # 个人中心
│   │   ├── diary/          # 日志模块
│   │   ├── stats/          # 统计页面
│   │   ├── medals/         # 勋章页面
│   │   ├── ranking/        # 排行榜
│   │   └── settings/       # 设置页面
│   ├── components/         # 公共组件
│   ├── utils/             # 工具函数
│   ├── images/            # 图片资源
│   └── styles/            # 样式文件
├── backend/               # 后端服务
│   ├── routes/            # 路由文件
│   ├── models/            # 数据模型
│   ├── controllers/       # 控制器
│   ├── middleware/        # 中间件
│   ├── utils/             # 工具函数
│   ├── uploads/           # 文件上传目录
│   └── logs/              # 日志文件
└── docs/                  # 项目文档
```

## 数据模型设计

### 用户模型 (User)
```javascript
{
  openid: String,           // 微信用户唯一标识
  nickname: String,         // 用户昵称
  avatar: String,           // 用户头像
  phone: String,            // 手机号（加密存储）
  parentRelation: String,   // 与父母关系
  reminderSettings: Object, // 提醒设置
  filialStats: Object,      // 孝心统计
  medals: Array,           // 获得勋章
  isActive: Boolean,       // 账户状态
  createdAt: Date,
  updatedAt: Date
}
```

### 日志模型 (Diary)
```javascript
{
  userId: ObjectId,         // 用户ID
  type: String,            // 类型：phone/video/visit
  date: Date,              // 记录日期
  duration: Number,        // 通话时长
  content: String,         // 记录内容
  media: Array,           // 媒体文件
  location: Object,       // 位置信息
  score: Number,          // 获得分数
  tags: Array,            // 标签
  isPublic: Boolean,      // 是否公开
  createdAt: Date,
  updatedAt: Date
}
```

### 勋章模型 (Medal)
```javascript
{
  type: String,            // 勋章类型
  name: String,            // 勋章名称
  description: String,     // 勋章描述
  icon: String,            // 勋章图标
  requirement: Object,     // 获得条件
  color: String,           // 勋章颜色
  isActive: Boolean,       // 是否启用
  createdAt: Date
}
```

## API接口文档

### 认证相关
- `POST /api/auth/wechat-login` - 微信授权登录
- `GET /api/auth/verify` - 验证token有效性
- `POST /api/auth/refresh` - 刷新token

### 用户相关
- `GET /api/users/profile` - 获取用户信息
- `PUT /api/users/profile` - 更新用户信息
- `POST /api/users/bind-phone` - 绑定手机号
- `PUT /api/users/reminder-settings` - 更新提醒设置

### 日志相关
- `GET /api/diaries` - 获取日志列表
- `GET /api/diaries/:id` - 获取日志详情
- `POST /api/diaries` - 创建日志
- `PUT /api/diaries/:id` - 更新日志
- `DELETE /api/diaries/:id` - 删除日志

### 统计相关
- `GET /api/stats/filial-score` - 获取孝心指数
- `GET /api/stats` - 获取统计数据
- `GET /api/stats/charts/:type` - 获取图表数据

### 勋章相关
- `GET /api/medals` - 获取用户勋章
- `GET /api/medals/all` - 获取所有勋章

## 功能模块详解

### 1. 用户管理模块
- **微信授权登录**: 通过微信code获取用户信息
- **个人信息管理**: 昵称、头像、关系设置
- **提醒设置**: 每日/每周提醒配置

### 2. 日志记录模块
- **手动记录**: 电话、视频、探访记录
- **媒体上传**: 图片、视频上传功能
- **位置记录**: 探访地点信息
- **标签系统**: 自定义标签分类

### 3. 孝心指数计算
- **计分规则**: 通话1分，探访3分
- **连续天数奖励**: 连续记录额外加分
- **月度统计**: 每月孝心指数计算
- **数据可视化**: 折线图、饼图展示

### 4. 社交激励模块
- **勋章系统**: 基于连续天数的勋章奖励
- **排行榜**: 月度孝心排行榜
- **分享功能**: 孝心指数分享到朋友圈
- **匿名模式**: 排行榜匿名展示

### 5. 数据安全模块
- **加密存储**: 敏感信息AES加密
- **隐私保护**: 数据仅对用户可见
- **数据删除**: 用户可删除所有数据
- **访问控制**: JWT token验证

## 部署说明

### 开发环境搭建
1. 安装Node.js (v16+)
2. 安装MongoDB
3. 克隆项目代码
4. 配置环境变量
5. 安装依赖并启动服务

### 生产环境部署
1. 服务器环境配置
2. 数据库部署
3. 域名和SSL证书配置
4. 小程序审核和发布

## 开发规范

### 代码规范
- 使用ESLint进行代码检查
- 遵循小程序开发规范
- 统一命名规范和注释标准

### 提交规范
- 使用语义化提交信息
- 代码审查机制
- 版本控制规范

## 注意事项

1. **微信小程序配置**: 需要在微信公众平台配置相关信息
2. **数据安全**: 严格保护用户隐私数据
3. **性能优化**: 注意小程序包大小和加载性能
4. **兼容性**: 确保在不同设备和系统版本上的兼容性

## 联系方式

如有技术问题，请联系开发团队。