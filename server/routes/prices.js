import express from 'express';
import { validationResult, query } from 'express-validator';
import Price from '../models/Price.js';
import Market from '../models/Market.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { priceSubmissionLimiter, enhancedValidation } from '../middleware/security.js';

const router = express.Router();

// Get prices with filtering
router.get('/', [
  query('country').optional().isString(),
  query('city').optional().isString(),
  query('category').optional().isIn(['grains', 'veg', 'fruit', 'meat', 'dairy', 'fuel', 'cooking', 'other']),
  query('item').optional().isString(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], optionalAuth, asyncHandler(async (req, res) => {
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
    category,
    item,
    page = 1,
    limit = 20,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // Build query
  const query = { status: 'verified' };
  
  if (country) query['market.country'] = country;
  if (city) query['market.city'] = city;
  if (category) query.category = category;
  if (item) query.item = new RegExp(item, 'i');

  // Sort options
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  const skip = (page - 1) * limit;

  const prices = await Price.find(query)
    .populate('reportedBy', 'username fullName reputation')
    .sort(sort)
    .limit(limit * 1)
    .skip(skip);

  const total = await Price.countDocuments(query);

  res.json({
    success: true,
    data: {
      prices: prices.map(price => price.toPublicJSON()),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// Get nearby prices
router.get('/nearby', [
  query('lat').isFloat().withMessage('Latitude is required'),
  query('lng').isFloat().withMessage('Longitude is required'),
  query('radius').optional().isInt({ min: 1, max: 100 }).withMessage('Radius must be between 1 and 100 km'),
  query('category').optional().isIn(['grains', 'veg', 'fruit', 'meat', 'dairy', 'fuel', 'cooking', 'other'])
], optionalAuth, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { lat, lng, radius = 10, category } = req.query;

  const query = {
    'market.location.coordinates': {
      $geoWithin: {
        $centerSphere: [[parseFloat(lng), parseFloat(lat)], radius / 6371] // Convert km to radians
      }
    },
    status: 'verified'
  };

  if (category) query.category = category;

  const prices = await Price.find(query)
    .populate('reportedBy', 'username fullName reputation')
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({
    success: true,
    data: {
      prices: prices.map(price => price.toPublicJSON())
    }
  });
}));

// Get price history for an item
router.get('/history/:itemName', [
  query('marketId').optional().isMongoId(),
  query('country').optional().isString(),
  query('city').optional().isString(),
  query('days').optional().isInt({ min: 1, max: 365 })
], optionalAuth, asyncHandler(async (req, res) => {
  const { itemName } = req.params;
  const { marketId, country, city, days = 30 } = req.query;

  const query = {
    item: new RegExp(itemName, 'i'),
    status: 'verified',
    createdAt: {
      $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    }
  };

  if (marketId) query['market._id'] = marketId;
  if (country) query['market.country'] = country;
  if (city) query['market.city'] = city;

  const prices = await Price.find(query)
    .sort({ createdAt: 1 })
    .limit(100);

  res.json({
    success: true,
    data: {
      prices: prices.map(price => price.toPublicJSON())
    }
  });
}));

// Submit new price
router.post('/', priceSubmissionLimiter, enhancedValidation.priceSubmission, authenticateToken, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const {
    item,
    category,
    price,
    unit,
    market,
    notes,
    tags,
    inStock = true,
    stockLevel = 'high'
  } = req.body;

  // Find or create market
  let marketDoc = await Market.findOne({
    name: market.name,
    city: market.city,
    country: market.country
  });

  if (!marketDoc) {
    marketDoc = new Market({
      name: market.name,
      location: {
        type: 'Point',
        coordinates: market.coordinates
      },
      address: market.address || `${market.name}, ${market.city}`,
      city: market.city,
      country: market.country,
      categories: [category]
    });
    await marketDoc.save();
  } else {
    // Add category if not exists
    if (!marketDoc.categories.includes(category)) {
      marketDoc.categories.push(category);
      await marketDoc.save();
    }
  }

  // Get previous price for comparison
  const previousPrice = await Price.findOne({
    item: new RegExp(item, 'i'),
    'market.name': market.name,
    'market.city': market.city,
    'market.country': market.country,
    status: 'verified'
  }).sort({ createdAt: -1 });

  // Create new price
  const newPrice = new Price({
    item,
    category,
    price,
    unit,
    market: {
      name: market.name,
      location: {
        type: 'Point',
        coordinates: market.coordinates
      },
      city: market.city,
      country: market.country
    },
    reportedBy: req.user._id,
    notes,
    tags,
    inStock,
    stockLevel
  });

  // Calculate price change
  if (previousPrice) {
    newPrice.calculatePriceChange(previousPrice);
  }

  await newPrice.save();

  // Update user reputation
  req.user.reportsCount += 1;
  await req.user.save();

  // Update market statistics
  marketDoc.totalReports += 1;
  await marketDoc.save();

  // Emit real-time update
  req.io?.emit('new-price', newPrice.toPublicJSON());

  res.status(201).json({
    success: true,
    message: 'Price submitted successfully',
    data: newPrice.toPublicJSON()
  });
}));

// Vote on price
router.post('/:priceId/vote', [
  body('helpful').isBoolean().withMessage('Helpful vote must be boolean')
], authenticateToken, asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { priceId } = req.params;
  const { helpful } = req.body;

  const price = await Price.findById(priceId);
  if (!price) {
    return res.status(404).json({
      success: false,
      message: 'Price not found'
    });
  }

  // Update helpful votes
  if (helpful) {
    price.helpfulVotes += 1;
    
    // Update reporter's reputation
    const reporter = await User.findById(price.reportedBy);
    if (reporter) {
      reporter.helpfulVotes += 1;
      reporter.reputation += 1;
      await reporter.save();
    }
  } else {
    price.reports += 1;
  }

  await price.save();

  res.json({
    success: true,
    message: 'Vote recorded successfully',
    data: {
      helpfulVotes: price.helpfulVotes,
      reports: price.reports
    }
  });
}));

// Get price statistics
router.get('/stats/overview', optionalAuth, asyncHandler(async (req, res) => {
  const { country, city, category } = req.query;

  const matchStage = { status: 'verified' };
  if (country) matchStage['market.country'] = country;
  if (city) matchStage['market.city'] = city;
  if (category) matchStage.category = category;

  const stats = await Price.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalPrices: { $sum: 1 },
        averagePrice: { $avg: '$price.amount' },
        categories: { $addToSet: '$category' },
        countries: { $addToSet: '$market.country' },
        cities: { $addToSet: '$market.city' }
      }
    }
  ]);

  const categoryStats = await Price.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        avgPrice: { $avg: '$price.amount' }
      }
    },
    { $sort: { count: -1 } }
  ]);

  res.json({
    success: true,
    data: {
      overview: stats[0] || {
        totalPrices: 0,
        averagePrice: 0,
        categories: [],
        countries: [],
        cities: []
      },
      categoryStats
    }
  });
}));

export default router;
