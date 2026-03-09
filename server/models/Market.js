import mongoose from 'mongoose';

const marketSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  address: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  country: {
    type: String,
    required: true
  },
  marketType: {
    type: String,
    enum: ['open_air', 'covered', 'supermarket', 'convenience_store', 'wholesale', 'retail'],
    default: 'open_air'
  },
  
  // Operating hours
  operatingHours: {
    monday: { open: String, close: String, closed: { type: Boolean, default: false } },
    tuesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    wednesday: { open: String, close: String, closed: { type: Boolean, default: false } },
    thursday: { open: String, close: String, closed: { type: Boolean, default: false } },
    friday: { open: String, close: String, closed: { type: Boolean, default: false } },
    saturday: { open: String, close: String, closed: { type: Boolean, default: false } },
    sunday: { open: String, close: String, closed: { type: Boolean, default: false } }
  },
  
  // Market statistics
  totalReports: {
    type: Number,
    default: 0
  },
  activeVendors: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  
  // Categories available
  categories: [{
    type: String,
    enum: ['grains', 'veg', 'fruit', 'meat', 'dairy', 'fuel', 'cooking', 'other']
  }],
  
  // Market verification
  verified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  // Contact information
  contact: {
    phone: String,
    email: String,
    website: String,
    socialMedia: {
      facebook: String,
      twitter: String,
      instagram: String
    }
  },
  
  // Images
  images: [{
    url: String,
    filename: String,
    caption: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Additional metadata
  description: {
    type: String,
    maxlength: 1000
  },
  tags: [String],
  
  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'closed'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Geospatial index for location queries
marketSchema.index({ location: '2dsphere' });
marketSchema.index({ city: 1, country: 1 });
marketSchema.index({ categories: 1 });
marketSchema.index({ verified: 1 });
marketSchema.index({ status: 1 });

// Method to get public market data
marketSchema.methods.toPublicJSON = function() {
  return {
    _id: this._id,
    name: this.name,
    location: this.location,
    address: this.address,
    city: this.city,
    country: this.country,
    marketType: this.marketType,
    operatingHours: this.operatingHours,
    totalReports: this.totalReports,
    activeVendors: this.activeVendors,
    averageRating: this.averageRating,
    categories: this.categories,
    verified: this.verified,
    contact: this.contact,
    images: this.images,
    description: this.description,
    tags: this.tags,
    status: this.status,
    createdAt: this.createdAt
  };
};

export default mongoose.model('Market', marketSchema);
