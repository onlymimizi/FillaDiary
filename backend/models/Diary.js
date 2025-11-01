const mongoose = require('mongoose');

const diarySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['phone', 'video', 'visit'],
    required: true
  },
  date: {
    type: Date,
    required: true,
    index: true
  },
  duration: {
    type: Number, // 通话时长，单位：分钟
    default: 0
  },
  content: {
    type: String,
    default: ''
  },
  media: [{
    type: {
      type: String,
      enum: ['image', 'video'],
      required: true
    },
    url: {
      type: String,
      required: true
    },
    filename: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  location: {
    name: {
      type: String,
      default: ''
    },
    address: {
      type: String,
      default: ''
    },
    latitude: {
      type: Number,
      default: null
    },
    longitude: {
      type: Number,
      default: null
    }
  },
  score: {
    type: Number,
    default: 0 // 自动计算：phone/video=1分，visit=3分
  },
  tags: [{
    type: String,
    default: []
  }],
  isPublic: {
    type: Boolean,
    default: false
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
diarySchema.index({ userId: 1, date: -1 });
diarySchema.index({ userId: 1, type: 1 });
diarySchema.index({ date: -1 });

// 保存前自动计算分数
diarySchema.pre('save', function(next) {
  if (this.type === 'visit') {
    this.score = 3;
  } else if (this.type === 'phone' || this.type === 'video') {
    this.score = 1;
  }
  next();
});

// 实例方法：格式化日期
diarySchema.methods.formatDate = function() {
  const date = new Date(this.date);
  return date.toISOString().split('T')[0];
};

// 实例方法：获取媒体文件统计
diarySchema.methods.getMediaStats = function() {
  const stats = {
    images: 0,
    videos: 0,
    totalSize: 0
  };

  this.media.forEach(item => {
    if (item.type === 'image') {
      stats.images++;
    } else if (item.type === 'video') {
      stats.videos++;
    }
    stats.totalSize += item.size;
  });

  return stats;
};

// 静态方法：获取用户指定时间范围的日志
diarySchema.statics.findByUserAndDateRange = function(userId, startDate, endDate) {
  return this.find({
    userId,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).sort({ date: -1 });
};

// 静态方法：获取用户指定月份的统计
diarySchema.statics.getMonthlyStats = function(userId, year, month) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  return this.aggregate([
    {
      $match: {
        userId: mongoose.Types.ObjectId(userId),
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalScore: { $sum: '$score' },
        totalDuration: { $sum: '$duration' }
      }
    }
  ]);
};

module.exports = mongoose.model('Diary', diarySchema);