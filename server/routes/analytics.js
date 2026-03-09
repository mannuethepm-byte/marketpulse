import express from 'express';
import { query, validationResult } from 'express-validator';
import Price from '../models/Price.js';
import Market from '../models/Market.js';
import User from '../models/User.js';
import { authenticateToken, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Get price trends
router.get('/trends', [
  query('country').optional().isString(),
  query('city').optional().isString(),
  query('category').optional().isIn(['grains', 'veg', 'fruit', 'meat', 'dairy', 'fuel', 'cooking', 'other']),
  query('days').optional().isInt({ min: 1, max: 365 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { country, city, category, days = 30 } = req.query;

  const matchStage = {
    status: 'verified',
    createdAt: {
      $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    }
  };

  if (country) matchStage['market.country'] = country;
  if (city) matchStage['market.city'] = city;
  if (category) matchStage.category = category;

  const trends = await Price.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          item: '$item',
          date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }
        },
        avgPrice: { $avg: '$price.amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.date': 1 } }
  ]);

  res.json({
    success: true,
    data: { trends }
  });
}));

// Get market insights
router.get('/insights', [
  query('country').optional().isString(),
  query('city').optional().isString()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { country, city } = req.query;

  const matchStage = { status: 'verified' };
  if (country) matchStage['market.country'] = country;
  if (city) matchStage['market.city'] = city;

  // Price changes
  const priceChanges = await Price.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$item',
        avgPrice: { $avg: '$price.amount' },
        avgChange: { $avg: '$priceChangePercent' },
        count: { $sum: 1 }
      }
    },
    { $sort: { avgChange: -1 } },
    { $limit: 10 }
  ]);

  // Top markets by activity
  const topMarkets = await Market.aggregate([
    { $match: country ? { country } : {} },
    { $sort: { totalReports: -1 } },
    { $limit: 10 }
  ]);

  // Category performance
  const categoryStats = await Price.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$category',
        avgPrice: { $avg: '$price.amount' },
        totalReports: { $sum: 1 },
        avgChange: { $avg: '$priceChangePercent' }
      }
    },
    { $sort: { totalReports: -1 } }
  ]);

  res.json({
    success: true,
    data: {
      priceChanges,
      topMarkets,
      categoryStats
    }
  });
}));

// Get user statistics (admin only)
router.get('/users', authenticateToken, authorize('admin'), asyncHandler(async (req, res) => {
  const userStats = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 },
        avgReputation: { $avg: '$reputation' },
        totalReports: { $sum: '$reportsCount' }
      }
    }
  ]);

  const countryStats = await User.aggregate([
    {
      $group: {
        _id: '$country',
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]);

  res.json({
    success: true,
    data: {
      userStats,
      countryStats
    }
  });
}));

export default router;
