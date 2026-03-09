import mongoose from 'mongoose';

const priceSchema = new mongoose.Schema({
  item: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['grains', 'veg', 'fruit', 'meat', 'dairy', 'fuel', 'cooking', 'other']
  },
  price: {
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      required: true,
      default: 'USD'
    }
  },
  unit: {
    type: String,
    required: true,
    trim: true
  },
  market: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    },
    city: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true
    }
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Verification status
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending'
  },
  
  // Image evidence
  images: [{
    url: String,
    filename: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Quality metrics
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  // Social proof
  helpfulVotes: {
    type: Number,
    default: 0
  },
  reports: {
    type: Number,
    default: 0
  },
  
  // Trend analysis
  previousPrice: {
    amount: Number,
    currency: String
  },
  priceChange: {
    type: Number,
    default: 0
  },
  priceChangePercent: {
    type: Number,
    default: 0
  },
  
  // Additional metadata
  notes: {
    type: String,
    maxlength: 500
  },
  tags: [String],
  
  // Availability
  inStock: {
    type: Boolean,
    default: true
  },
  stockLevel: {
    type: String,
    enum: ['high', 'medium', 'low', 'out'],
    default: 'high'
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
priceSchema.index({ 'market.location.coordinates': '2dsphere' });
priceSchema.index({ item: 1, 'market.country': 1 });
priceSchema.index({ category: 1, 'market.country': 1 });
priceSchema.index({ reportedBy: 1 });
priceSchema.index({ status: 1 });
priceSchema.index({ createdAt: -1 });
priceSchema.index({ 'price.amount': 1 });

// Compound index for price history
priceSchema.index({ 
  item: 1, 
  'market.name': 1, 
  'market.country': 1, 
  createdAt: -1 
});

// Method to calculate price change
priceSchema.methods.calculatePriceChange = function(previousPriceData) {
  if (previousPriceData && previousPriceData.price.amount) {
    this.previousPrice = {
      amount: previousPriceData.price.amount,
      currency: previousPriceData.price.currency
    };
    this.priceChange = this.price.amount - previousPriceData.price.amount;
    this.priceChangePercent = (this.priceChange / previousPriceData.price.amount) * 100;
  }
};

// Method to get public price data
priceSchema.methods.toPublicJSON = function() {
  return {
    _id: this._id,
    item: this.item,
    category: this.category,
    price: this.price,
    unit: this.unit,
    market: {
      name: this.market.name,
      city: this.market.city,
      country: this.market.country
    },
    status: this.status,
    helpfulVotes: this.helpfulVotes,
    reports: this.reports,
    priceChange: this.priceChange,
    priceChangePercent: this.priceChangePercent,
    notes: this.notes,
    inStock: this.inStock,
    stockLevel: this.stockLevel,
    createdAt: this.createdAt,
    images: this.images
  };
};

export default mongoose.model('Price', priceSchema);
