const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  openid: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  unionid: {
    type: String,
    default: null
  },
  nickname: {
    type: String,
    default: '用户'
  },
  avatar: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: null
  },
  parentRelation: {
    type: String,
    enum: ['father', 'mother', 'grandparents', 'others'],
    default: 'father'
  },
  reminderSettings: {
    dailyReminder: {
      enabled: {
        type: Boolean,
        default: true
      },
      time: {
        type: String,
        default: '19:00'
      }
    },
    weeklyReminder: {
      enabled: {
        type: Boolean,
        default: false
      },
      day: {
        type: String,
        enum: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
        default: 'sunday'
      },
      time: {
        type: String,
        default: '10:00'
      }
    }
  },
  filialStats: {
    totalScore: {
      type: Number,
      default: 0
    },
    currentMonthScore: {
      type: Number,
      default: 0
    },
    consecutiveDays: {
      type: Number,
      default: 0
    },
    totalCallCount: {
      type: Number,
      default: 0
    },
    totalVisitCount: {
      type: Number,
      default: 0
    }
  },
  medals: [{
    type: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      required: true
    },
    earnedAt: {
      type: Date,
      default: Date.now
    },
    consecutiveDays: {
      type: Number,
      required: true
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastActiveAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 索引
userSchema.index({ openid: 1 });
userSchema.index({ createdAt: -1 });

// 实例方法：更新最后活跃时间
userSchema.methods.updateLastActive = function() {
  this.lastActiveAt = new Date();
  return this.save();
};

// 实例方法：获取用户统计信息
userSchema.methods.getStats = function() {
  return {
    totalScore: this.filialStats.totalScore,
    currentMonthScore: this.filialStats.currentMonthScore,
    consecutiveDays: this.filialStats.consecutiveDays,
    totalCallCount: this.filialStats.totalCallCount,
    totalVisitCount: this.filialStats.totalVisitCount,
    medalsCount: this.medals.length
  };
};

// 静态方法：根据openid查找用户
userSchema.statics.findByOpenid = function(openid) {
  return this.findOne({ openid, isActive: true });
};

module.exports = mongoose.model('User', userSchema);