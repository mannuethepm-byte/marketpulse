import express from 'express';
import { body, validationResult, query } from 'express-validator';
import Market from '../models/Market.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Get all markets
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

  const query = {};
  
  if (country) query.country = country;
  if (city) query.city = city;
  if (verified !== undefined) query.verified = verified === 'true';

  const skip = (page - 1) * limit;

  const markets = await Market.find(query)
    .sort({ totalReports: -1, averageRating: -1 })
    .limit(limit * 1)
    .skip(skip);

  const total = await Market.countDocuments(query);

  res.json({
    success: true,
    data: {
      markets: markets.map(market => market.toPublicJSON()),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// Get nearby markets
router.get('/nearby', [
  query('lat').isFloat().withMessage('Latitude is required'),
  query('lng').isFloat().withMessage('Longitude is required'),
  query('radius').optional().isInt({ min: 1, max: 100 }).withMessage('Radius must be between 1 and 100 km')
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { lat, lng, radius = 10 } = req.query;

  const markets = await Market.find({
    location: {
      $geoWithin: {
        $centerSphere: [[parseFloat(lng), parseFloat(lat)], radius / 6371]
      }
    }
  })
  .sort({ totalReports: -1 })
  .limit(50);

  res.json({
    success: true,
    data: {
      markets: markets.map(market => market.toPublicJSON())
    }
  });
}));

// Get market details
router.get('/:marketId', asyncHandler(async (req, res) => {
  const { marketId } = req.params;

  const market = await Market.findById(marketId);
  
  if (!market) {
    return res.status(404).json({
      success: false,
      message: 'Market not found'
    });
  }

  res.json({
    success: true,
    data: market.toPublicJSON()
  });
}));

// Create new market (admin only)
router.post('/', [
  body('name').notEmpty().withMessage('Market name is required'),
  body('address').notEmpty().withMessage('Address is required'),
  body('city').notEmpty().withMessage('City is required'),
  body('country').notEmpty().withMessage('Country is required'),
  body('coordinates').isArray({ min: 2, max: 2 }).withMessage('Coordinates are required'),
  body('marketType').optional().isIn(['open_air', 'covered', 'supermarket', 'convenience_store', 'wholesale', 'retail'])
], authenticateToken, authorize('admin'), asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const {
    name,
    address,
    city,
    country,
    coordinates,
    marketType = 'open_air',
    operatingHours,
    categories,
    description,
    tags
  } = req.body;

  const market = new Market({
    name,
    location: {
      type: 'Point',
      coordinates
    },
    address,
    city,
    country,
    marketType,
    operatingHours,
    categories,
    description,
    tags,
    verified: true,
    verifiedBy: req.user._id
  });

  await market.save();

  res.status(201).json({
    success: true,
    message: 'Market created successfully',
    data: market.toPublicJSON()
  });
}));

export default router;
