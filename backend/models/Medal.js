const mongoose = require('mongoose');

const medalSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert', 'master'],
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    required: true
  },
  requirement: {
    consecutiveDays: {
      type: Number,
      required: true
    },
    totalScore: {
      type: Number,
      default: 0
    }
  },
  color: {
    type: String,
    default: '#FFD700'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 静态方法：获取所有可用勋章
medalSchema.statics.getAvailableMedals = function() {
  return this.find({ isActive: true }).sort({ requirement: 1 });
};

// 静态方法：根据连续天数获取应得勋章
medalSchema.statics.getMedalByDays = function(consecutiveDays) {
  return this.findOne({
    isActive: true,
    'requirement.consecutiveDays': { $lte: consecutiveDays }
  }).sort({ 'requirement.consecutiveDays': -1 });
};

module.exports = mongoose.model('Medal', medalSchema);