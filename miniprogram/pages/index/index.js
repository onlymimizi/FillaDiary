const statsAPI = require('../../utils/api').statsAPI;

Page({
  data: {
    userInfo: null,
    filialScore: 0,
    todayStatus: {
      hasContacted: false,
      contactType: '',
      contactTime: ''
    },
    monthlyStats: {
      callCount: 0,
      visitCount: 0,
      totalScore: 0
    },
    recentActivities: [],
    medals: [],
    loading: true
  },

  onLoad() {
    this.loadUserInfo();
    this.loadDashboardData();
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadDashboardData();
  },

  onPullDownRefresh() {
    this.loadDashboardData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({ userInfo });
    }
  },

  // 加载仪表板数据
  async loadDashboardData() {
    try {
      this.setData({ loading: true });

      // 并行请求多个接口
      const [filialScore, stats] = await Promise.all([
        statsAPI.getFilialScore(),
        statsAPI.getStats('month')
      ]);

      // 处理统计数据
      const monthlyStats = {
        callCount: stats.callCount || 0,
        visitCount: stats.visitCount || 0,
        totalScore: stats.totalScore || 0
      };

      // 检查今日是否已联系
      const todayStatus = this.checkTodayStatus(stats.recentActivities || []);

      this.setData({
        filialScore: filialScore.currentScore || 0,
        monthlyStats,
        todayStatus,
        recentActivities: stats.recentActivities || [],
        medals: stats.medals || [],
        loading: false
      });

    } catch (error) {
      console.error('加载仪表板数据失败:', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '数据加载失败',
        icon: 'none'
      });
    }
  },

  // 检查今日状态
  checkTodayStatus(activities) {
    const today = new Date().toDateString();
    const todayActivity = activities.find(activity =>
      new Date(activity.date).toDateString() === today
    );

    if (todayActivity) {
      return {
        hasContacted: true,
        contactType: todayActivity.type,
        contactTime: new Date(activity.date).toLocaleTimeString('zh-CN', {
          hour: '2-digit',
          minute: '2-digit'
        })
      };
    }

    return {
      hasContacted: false,
      contactType: '',
      contactTime: ''
    };
  },

  // 快速记录通话
  quickRecordPhone() {
    wx.navigateTo({
      url: '/pages/diary/add/add?type=phone'
    });
  },

  // 快速记录探访
  quickRecordVisit() {
    wx.navigateTo({
      url: '/pages/diary/add/add?type=visit'
    });
  },

  // 查看统计详情
  viewStats() {
    wx.switchTab({
      url: '/pages/stats/stats'
    });
  },

  // 查看日志列表
  viewDiaries() {
    wx.switchTab({
      url: '/pages/diary/list/list'
    });
  },

  // 查看勋章
  viewMedals() {
    wx.navigateTo({
      url: '/pages/medals/medals'
    });
  },

  // 设置提醒
  setReminder() {
    wx.navigateTo({
      url: '/pages/settings/settings?tab=reminder'
    });
  },

  // 分享孝心指数
  shareScore() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  // 分享给朋友
  onShareAppMessage() {
    return {
      title: '我的孝心指数是' + this.data.filialScore + '分，一起来记录孝心吧！',
      path: '/pages/index/index',
      imageUrl: '/images/share-score.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '孝心日志 - 记录与父母的温馨时光',
      imageUrl: '/images/share-timeline.png'
    };
  }
})