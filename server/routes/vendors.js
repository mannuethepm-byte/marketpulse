import express from 'express';
import { body, validationResult, query } from 'express-validator';
import User from '../models/User.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Get all vendors
router.get('/', [
  query('country').optional().isString(),
  query('city').optional().isString(),
  query('verified').optional().isBoolean(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const {
    country,
    city,
    verified,
    page = 1,
    limit = 20
  } = req.query;

  const query = { role: 'vendor' };
  
  if (country) query.country = country;
  if (city) query.city = city;
  if (verified !== undefined) query['vendorProfile.verified'] = verified === 'true';

  const skip = (page - 1) * limit;

  const vendors = await User.find(query)
    .sort({ 'vendorProfile.rating': -1, 'vendorProfile.reviewCount': -1 })
    .limit(limit * 1)
    .skip(skip);

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: {
      vendors: vendors.map(vendor => vendor.toPublicJSON()),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// Get vendor profile
router.get('/:vendorId', asyncHandler(async (req, res) => {
  const { vendorId } = req.params;

  const vendor = await User.findOne({
    _id: vendorId,
    role: 'vendor'
  });

  if (!vendor) {
    return res.status(404).json({
      success: false,
      message: 'Vendor not found'
    });
  }

  res.json({
    success: true,
    data: vendor.toPublicJSON()
  });
}));

// Update vendor profile (vendor only)
router.put('/profile', [
  body('vendorProfile.businessName').optional().isString(),
  body('vendorProfile.businessType').optional().isString(),
  body('vendorProfile.marketLocation').optional().isString(),
  body('vendorProfile.operatingHours').optional().isString(),
  body('vendorProfile.description').optional().isString()
], authenticateToken, authorize('vendor'), asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { vendorProfile } = req.body;

  const vendor = await User.findById(req.user._id);
  
  if (vendorProfile.businessName) vendor.vendorProfile.businessName = vendorProfile.businessName;
  if (vendorProfile.businessType) vendor.vendorProfile.businessType = vendorProfile.businessType;
  if (vendorProfile.marketLocation) vendor.vendorProfile.marketLocation = vendorProfile.marketLocation;
  if (vendorProfile.operatingHours) vendor.vendorProfile.operatingHours = vendorProfile.operatingHours;
  if (vendorProfile.description) vendor.vendorProfile.description = vendorProfile.description;

  await vendor.save();

  res.json({
    success: true,
    message: 'Vendor profile updated successfully',
    data: vendor.toPublicJSON()
  });
}));

// Rate vendor
router.post('/:vendorId/rate', [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('review').optional().isString().isLength({ max: 500 })
], authenticateToken, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { vendorId } = req.params;
  const { rating, review } = req.body;

  const vendor = await User.findOne({
    _id: vendorId,
    role: 'vendor'
  });

  if (!vendor) {
    return res.status(404).json({
      success: false,
      message: 'Vendor not found'
    });
  }

  // TODO: Implement rating system with reviews
  // For now, just update the average rating
  const currentRating = vendor.vendorProfile.rating || 0;
  const currentReviewCount = vendor.vendorProfile.reviewCount || 0;
  
  const newReviewCount = currentReviewCount + 1;
  const newRating = ((currentRating * currentReviewCount) + rating) / newReviewCount;

  vendor.vendorProfile.rating = newRating;
  vendor.vendorProfile.reviewCount = newReviewCount;

  await vendor.save();

  res.json({
    success: true,
    message: 'Vendor rated successfully',
    data: {
      rating: newRating,
      reviewCount: newReviewCount
    }
  });
}));

export default router;
