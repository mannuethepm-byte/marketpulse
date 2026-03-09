import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true
  },
  country: {
    type: String,
    required: true
  },
  city: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'vendor', 'admin'],
    default: 'user'
  },
  profileImage: {
    type: String,
    default: ''
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  
  // Reputation system
  reputation: {
    type: Number,
    default: 0
  },
  reportsCount: {
    type: Number,
    default: 0
  },
  helpfulVotes: {
    type: Number,
    default: 0
  },
  
  // Vendor specific fields
  vendorProfile: {
    businessName: String,
    businessType: String,
    marketLocation: String,
    operatingHours: String,
    description: String,
    verified: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviewCount: {
      type: Number,
      default: 0
    }
  },
  
  // Preferences
  preferences: {
    notifications: {
      priceAlerts: { type: Boolean, default: true },
      marketUpdates: { type: Boolean, default: true },
      promotional: { type: Boolean, default: false }
    },
    currency: {
      type: String,
      default: 'USD'
    },
    language: {
      type: String,
      default: 'en'
    }
  },
  
  // Location tracking
  lastLocation: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  }
}, {
  timestamps: true
});

// Index for geospatial queries
userSchema.index({ 'lastLocation.coordinates': '2dsphere' });

// Method to get public user data
userSchema.methods.toPublicJSON = function() {
  return {
    _id: this._id,
    username: this.username,
    fullName: this.fullName,
    profileImage: this.profileImage,
    country: this.country,
    city: this.city,
    role: this.role,
    reputation: this.reputation,
    reportsCount: this.reportsCount,
    helpfulVotes: this.helpfulVotes,
    vendorProfile: this.vendorProfile,
    createdAt: this.createdAt
  };
};

export default mongoose.model('User', userSchema);
