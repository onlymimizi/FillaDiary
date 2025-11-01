const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const WeChatUtils = require('../utils/wechat');
const { logger } = require('../utils/logger');

const router = express.Router();

// 微信授权登录
router.post('/wechat-login', async (req, res) => {
  try {
    const { code, userInfo } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: '缺少授权码'
      });
    }

    // 获取微信用户信息
    const wechatData = await WeChatUtils.getOpenidAndSessionKey(code);

    // 查找或创建用户
    let user = await User.findByOpenid(wechatData.openid);

    if (!user) {
      // 创建新用户
      user = new User({
        openid: wechatData.openid,
        unionid: wechatData.unionid,
        nickname: userInfo?.nickName || '用户',
        avatar: userInfo?.avatarUrl || '',
        phone: null
      });

      await user.save();
      logger.info(`新用户注册: ${wechatData.openid}`);
    } else {
      // 更新用户信息
      if (userInfo) {
        user.nickname = userInfo.nickName || user.nickname;
        user.avatar = userInfo.avatarUrl || user.avatar;
      }
      user.lastActiveAt = new Date();
      await user.save();
    }

    // 生成JWT token
    const token = jwt.sign(
      { userId: user._id, openid: user.openid },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user._id,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone ? '已绑定' : '未绑定',
          parentRelation: user.parentRelation,
          filialStats: user.getStats()
        }
      }
    });

  } catch (error) {
    logger.error('微信登录失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '登录失败'
    });
  }
});

// 验证token有效性
router.get('/verify', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token缺失'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: '用户不存在或已被禁用'
      });
    }

    res.json({
      success: true,
      message: 'Token有效',
      data: {
        user: {
          id: user._id,
          nickname: user.nickname,
          avatar: user.avatar,
          phone: user.phone ? '已绑定' : '未绑定',
          parentRelation: user.parentRelation,
          filialStats: user.getStats()
        }
      }
    });

  } catch (error) {
    logger.error('Token验证失败:', error);
    res.status(403).json({
      success: false,
      message: 'Token无效或已过期'
    });
  }
});

// 刷新token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: '缺少刷新token'
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: '用户不存在或已被禁用'
      });
    }

    // 生成新的token
    const newToken = jwt.sign(
      { userId: user._id, openid: user.openid },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      message: 'Token刷新成功',
      data: {
        token: newToken
      }
    });

  } catch (error) {
    logger.error('Token刷新失败:', error);
    res.status(403).json({
      success: false,
      message: '刷新token失败'
    });
  }
});

module.exports = router;