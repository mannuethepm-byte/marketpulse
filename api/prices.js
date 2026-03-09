import { Router } from 'express';
import { body, validationResult, query } from 'express-validator';
import Price from '../models/Price.js';
import Market from '../models/Market.js';

const router = Router();

// Get prices with filtering
router.get('/', [
  query('country').optional().isIn(['ZW']),
  query('city').optional().isString(),
  query('category').optional().isIn(['grains', 'veg', 'fruit', 'meat', 'dairy', 'fuel', 'cooking', 'other']),
  query('item').optional().isString(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      country = 'ZW',
      city,
      category,
      item,
      page = 1,
      limit = 20
    } = req.query;

    // Build filter
    const filter = { country: 'ZW' };
    
    if (city) filter['market.city'] = city;
    if (category) filter.category = category;
    if (item) filter.item = new RegExp(item, 'i');

    // Get prices
    const prices = await Price.find(filter)
      .populate('market')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Price.countDocuments(filter);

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
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get single price
router.get('/:id', async (req, res) => {
  try {
    const price = await Price.findById(req.params.id).populate('market');
    
    if (!price) {
      return res.status(404).json({
        success: false,
        message: 'Price not found'
      });
    }

    res.json({
      success: true,
      data: {
        price: price.toPublicJSON()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Submit new price
router.post('/', [
  body('item').notEmpty().withMessage('Item name is required'),
  body('category').isIn(['grains', 'veg', 'fruit', 'meat', 'dairy', 'fuel', 'cooking', 'other']),
  body('price.amount').isFloat({ min: 0 }).withMessage('Price must be positive'),
  body('price.currency').isLength({ min: 3, max: 3 }).withMessage('Currency must be 3 letters'),
  body('unit').notEmpty().withMessage('Unit is required'),
  body('market.name').notEmpty().withMessage('Market name is required'),
  body('market.city').notEmpty().withMessage('Market city is required'),
  body('market.country').isIn(['ZW']).withMessage('Only Zimbabwe supported')
], async (req, res) => {
  try {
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
      notes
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
        city: market.city,
        country: market.country,
        coordinates: market.coordinates || [0, 0]
      });
      await marketDoc.save();
    }

    // Create price
    const priceDoc = new Price({
      item,
      category,
      price,
      unit,
      market: marketDoc._id,
      submittedBy: req.user?.id,
      notes
    });

    await priceDoc.save();

    res.status(201).json({
      success: true,
      message: 'Price submitted successfully',
      data: {
        price: priceDoc.toPublicJSON()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

export default router;
