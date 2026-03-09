import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  type: {
    type: String,
    enum: ['price_spike', 'price_drop', 'shortage', 'surplus', 'market_closed', 'new_vendor', 'verified_price'],
    required: true
  },
  
  // Severity levels
  level: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true
  },
  
  // Location information
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number] }
  },
  market: {
    name: String,
    city: String,
    country: String
  },
  country: String,
  
  // Item information (if applicable)
  item: {
    name: String,
    category: String,
    currentPrice: {
      amount: Number,
      currency: String
    },
    previousPrice: {
      amount: Number,
      currency: String
    },
    priceChangePercent: Number
  },
  
  // Source information
  source: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sourceType: {
    type: String,
    enum: ['user', 'system', 'admin'],
    default: 'user'
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'resolved', 'expired'],
    default: 'active'
  },
  
  // Visibility
  visibility: {
    type: String,
    enum: ['public', 'country', 'city', 'market', 'private'],
    default: 'public'
  },
  
  // Target audience
  targetUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Engagement metrics
  views: {
    type: Number,
    default: 0
  },
  clicks: {
    type: Number,
    default: 0
  },
  helpfulVotes: {
    type: Number,
    default: 0
  },
  reports: {
    type: Number,
    default: 0
  },
  
  // Actions taken
  actions: [{
    type: String,
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  // Expiration
  expiresAt: {
    type: Date
  },
  
  // Related entities
  relatedPrices: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Price'
  }],
  relatedMarkets: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Market'
  }],
  
  // Metadata
  tags: [String],
  metadata: {
    confidence: Number,
    verificationStatus: String,
    lastUpdated: Date
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
alertSchema.index({ location: '2dsphere' });
alertSchema.index({ country: 1, status: 1 });
alertSchema.index({ type: 1, level: 1 });
alertSchema.index({ source: 1 });
alertSchema.index({ status: 1, expiresAt: 1 });
alertSchema.index({ createdAt: -1 });

// TTL index for expired alerts
alertSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Method to get public alert data
alertSchema.methods.toPublicJSON = function() {
  return {
    _id: this._id,
    title: this.title,
    description: this.description,
    type: this.type,
    level: this.level,
    location: this.location,
    market: this.market,
    country: this.country,
    item: this.item,
    status: this.status,
    visibility: this.visibility,
    views: this.views,
    clicks: this.clicks,
    helpfulVotes: this.helpfulVotes,
    reports: this.reports,
    actions: this.actions,
    tags: this.tags,
    createdAt: this.createdAt,
    expiresAt: this.expiresAt
  };
};

export default mongoose.model('Alert', alertSchema);
