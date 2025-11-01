// API工具类
class API {
  constructor() {
    this.baseUrl = getApp().globalData.baseUrl;
    this.token = wx.getStorageSync('token') || '';
  }

  // 通用请求方法
  request(options) {
    const { url, method = 'GET', data = {}, header = {} } = options;

    return new Promise((resolve, reject) => {
      wx.request({
        url: `${this.baseUrl}${url}`,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          'Authorization': this.token ? `Bearer ${this.token}` : '',
          ...header
        },
        success: (res) => {
          if (res.statusCode === 200) {
            if (res.data.success) {
              resolve(res.data.data);
            } else {
              wx.showToast({
                title: res.data.message || '请求失败',
                icon: 'none'
              });
              reject(new Error(res.data.message));
            }
          } else if (res.statusCode === 401) {
            // Token过期，需要重新登录
            wx.removeStorageSync('token');
            wx.removeStorageSync('userInfo');
            wx.showToast({
              title: '登录已过期',
              icon: 'none'
            });
            setTimeout(() => {
              wx.navigateTo({
                url: '/pages/login/login'
              });
            }, 1500);
            reject(new Error('登录已过期'));
          } else {
            wx.showToast({
              title: '网络请求失败',
              icon: 'none'
            });
            reject(new Error('网络请求失败'));
          }
        },
        fail: (error) => {
          wx.showToast({
            title: '网络连接失败',
            icon: 'none'
          });
          reject(error);
        }
      });
    });
  }

  // GET请求
  get(url, params = {}) {
    const queryString = Object.keys(params).length > 0
      ? '?' + Object.keys(params).map(key => `${key}=${encodeURIComponent(params[key])}`).join('&')
      : '';

    return this.request({
      url: url + queryString,
      method: 'GET'
    });
  }

  // POST请求
  post(url, data = {}) {
    return this.request({
      url,
      method: 'POST',
      data
    });
  }

  // PUT请求
  put(url, data = {}) {
    return this.request({
      url,
      method: 'PUT',
      data
    });
  }

  // DELETE请求
  delete(url) {
    return this.request({
      url,
      method: 'DELETE'
    });
  }

  // 文件上传
  uploadFile(filePath, fileName, formData = {}) {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${this.baseUrl}/upload`,
        filePath,
        name: 'file',
        formData: {
          fileName,
          ...formData
        },
        header: {
          'Authorization': this.token ? `Bearer ${this.token}` : ''
        },
        success: (res) => {
          try {
            const data = JSON.parse(res.data);
            if (data.success) {
              resolve(data.data);
            } else {
              wx.showToast({
                title: data.message || '上传失败',
                icon: 'none'
              });
              reject(new Error(data.message));
            }
          } catch (error) {
            wx.showToast({
              title: '上传失败',
              icon: 'none'
            });
            reject(error);
          }
        },
        fail: (error) => {
          wx.showToast({
            title: '上传失败',
            icon: 'none'
          });
          reject(error);
        }
      });
    });
  }

  // 设置token
  setToken(token) {
    this.token = token;
    wx.setStorageSync('token', token);
  }

  // 清除token
  clearToken() {
    this.token = '';
    wx.removeStorageSync('token');
  }
}

// 导出单例
const api = new API();

// 导出各个模块的API方法
export default api;

// 认证相关API
export const authAPI = {
  // 微信登录
  wechatLogin: (code, userInfo) => api.post('/auth/wechat-login', { code, userInfo }),

  // 验证token
  verifyToken: () => api.get('/auth/verify'),

  // 刷新token
  refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken })
};

// 用户相关API
export const userAPI = {
  // 获取用户信息
  getUserInfo: () => api.get('/users/profile'),

  // 更新用户信息
  updateUserInfo: (data) => api.put('/users/profile', data),

  // 绑定手机号
  bindPhone: (phone) => api.post('/users/bind-phone', { phone }),

  // 更新提醒设置
  updateReminderSettings: (settings) => api.put('/users/reminder-settings', settings)
};

// 日志相关API
export const diaryAPI = {
  // 获取日志列表
  getDiaries: (params) => api.get('/diaries', params),

  // 获取日志详情
  getDiaryDetail: (id) => api.get(`/diaries/${id}`),

  // 创建日志
  createDiary: (data) => api.post('/diaries', data),

  // 更新日志
  updateDiary: (id, data) => api.put(`/diaries/${id}`, data),

  // 删除日志
  deleteDiary: (id) => api.delete(`/diaries/${id}`)
};

// 统计相关API
export const statsAPI = {
  // 获取孝心指数
  getFilialScore: () => api.get('/stats/filial-score'),

  // 获取统计数据
  getStats: (period) => api.get('/stats', { period }),

  // 获取图表数据
  getChartData: (type, period) => api.get(`/stats/charts/${type}`, { period })
};

// 勋章相关API
export const medalAPI = {
  // 获取用户勋章
  getUserMedals: () => api.get('/medals'),

  // 获取所有勋章
  getAllMedals: () => api.get('/medals/all')
};

// 排行榜相关API
export const rankingAPI = {
  // 获取排行榜
  getRanking: (type, period) => api.get('/ranking', { type, period })
};