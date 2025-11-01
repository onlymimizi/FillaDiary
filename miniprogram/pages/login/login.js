const authAPI = require('../../utils/api').authAPI;

Page({
  data: {
    canIUse: wx.canIUse('button.open-type.getUserInfo'),
    hasUserInfo: false,
    userInfo: null,
    loading: false
  },

  onLoad() {
    // 检查是否已经登录
    const token = wx.getStorageSync('token');
    if (token) {
      // 验证token有效性
      authAPI.verifyToken().then(() => {
        // token有效，跳转到首页
        wx.switchTab({
          url: '/pages/index/index'
        });
      }).catch(() => {
        // token无效，清除本地存储
        wx.removeStorageSync('token');
        wx.removeStorageSync('userInfo');
      });
    }

    // 检查用户授权
    if (app.globalData.userInfo) {
      this.setData({
        userInfo: app.globalData.userInfo,
        hasUserInfo: true
      });
    } else if (this.data.canIUse) {
      // 由于 getUserInfo 是网络请求，可能会在 Page.onLoad 之后才返回
      // 所以此处加入 callback 以防止这种情况
      app.userInfoReadyCallback = res => {
        this.setData({
          userInfo: res.userInfo,
          hasUserInfo: true
        });
      }
    } else {
      // 在没有 open-type=getUserInfo 版本的兼容处理
      wx.getUserInfo({
        success: res => {
          app.globalData.userInfo = res.userInfo
          this.setData({
            userInfo: res.userInfo,
            hasUserInfo: true
          })
        }
      })
    }
  },

  // 获取用户信息
  getUserInfo: function(e) {
    if (e.detail.userInfo) {
      app.globalData.userInfo = e.detail.userInfo
      this.setData({
        userInfo: e.detail.userInfo,
        hasUserInfo: true
      })
    } else {
      wx.showToast({
        title: '需要授权才能使用',
        icon: 'none'
      });
    }
  },

  // 微信授权登录
  handleWechatLogin() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    // 获取微信登录凭证
    wx.login({
      success: (res) => {
        if (res.code) {
          this.performLogin(res.code);
        } else {
          this.handleLoginError('获取微信登录凭证失败');
        }
      },
      fail: () => {
        this.handleLoginError('微信登录失败');
      }
    });
  },

  // 执行登录
  async performLogin(code) {
    try {
      const userInfo = this.data.userInfo;
      const result = await authAPI.wechatLogin(code, userInfo);

      // 保存token和用户信息
      wx.setStorageSync('token', result.token);
      wx.setStorageSync('userInfo', result.user);

      // 更新全局数据
      const app = getApp();
      app.globalData.userInfo = result.user;
      app.globalData.token = result.token;

      wx.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      });

      // 跳转到首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);

    } catch (error) {
      this.handleLoginError(error.message || '登录失败');
    } finally {
      this.setData({ loading: false });
    }
  },

  // 处理登录错误
  handleLoginError(message) {
    this.setData({ loading: false });
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    });
  },

  // 跳转到用户协议
  showUserAgreement() {
    wx.showModal({
      title: '用户协议',
      content: '感谢您使用孝心日志小程序。本小程序旨在帮助您记录与父母的联系，培养孝心习惯。使用本小程序即表示您同意我们的服务条款和隐私政策。',
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  // 跳转到隐私政策
  showPrivacyPolicy() {
    wx.showModal({
      title: '隐私政策',
      content: '我们非常重视您的隐私。您的个人信息和记录数据将被加密存储，仅用于提供本小程序服务。我们不会将您的信息分享给第三方。',
      showCancel: false,
      confirmText: '我知道了'
    });
  }
})