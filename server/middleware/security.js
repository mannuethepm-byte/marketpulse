import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { body, validationResult } from 'express-validator';

// Security headers configuration
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      connectSrc: ["'self'", "ws:", "wss:"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      manifestSrc: ["'self'"],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
});

// Rate limiting configurations
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => req.ip + ':' + (req.body?.email || req.path)
});

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

export const priceSubmissionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 price submissions per hour
  message: {
    success: false,
    message: 'Too many price submissions. Please wait before submitting more.',
    retryAfter: '1 hour'
  },
  keyGenerator: (req) => req.user?.id || req.ip
});

export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 uploads per hour
  message: {
    success: false,
    message: 'Too many file uploads. Please wait before uploading more.',
    retryAfter: '1 hour'
  },
  keyGenerator: (req) => req.user?.id || req.ip
});

// Password validation
export const validatePassword = (password) => {
  const minLength = 12;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const noCommonPatterns = !/(.)\1{2,}/.test(password); // No 3+ consecutive same chars
  
  const errors = [];
  if (password.length < minLength) errors.push('Password must be at least 12 characters');
  if (!hasUpperCase) errors.push('Password must contain uppercase letters');
  if (!hasLowerCase) errors.push('Password must contain lowercase letters');
  if (!hasNumbers) errors.push('Password must contain numbers');
  if (!hasSpecialChar) errors.push('Password must contain special characters');
  if (!noCommonPatterns) errors.push('Password cannot contain 3+ consecutive identical characters');
  
  return {
    isValid: errors.length === 0,
    strength: calculatePasswordStrength(password),
    errors
  };
};

const calculatePasswordStrength = (password) => {
  let strength = 0;
  
  // Length contribution
  if (password.length >= 8) strength += 1;
  if (password.length >= 12) strength += 1;
  if (password.length >= 16) strength += 1;
  
  // Character variety
  if (/[a-z]/.test(password)) strength += 1;
  if (/[A-Z]/.test(password)) strength += 1;
  if (/\d/.test(password)) strength += 1;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 1;
  
  // Complexity bonus
  if (/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
    strength += 1;
  }
  
  return Math.min(strength, 5); // Max strength of 5
};

// Input sanitization
export const sanitizeInput = (req, res, next) => {
  // Sanitize string inputs
  const sanitizeString = (str) => {
    if (typeof str !== 'string') return str;
    return str
      .trim()
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, ''); // Remove event handlers
  };

  // Recursively sanitize object
  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        sanitized[key] = sanitizeString(value);
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map(item => 
          typeof item === 'string' ? sanitizeString(item) : sanitizeObject(item)
        );
      } else if (typeof value === 'object') {
        sanitized[key] = sanitizeObject(value);
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  };

  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  if (req.query) {
    req.query = sanitizeObject(req.query);
  }
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

// Enhanced validation rules
export const enhancedValidation = {
  register: [
    body('username')
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be 3-30 characters')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Username can only contain letters, numbers, and underscores'),
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please enter a valid email'),
    body('password')
      .custom((value) => {
        const validation = validatePassword(value);
        if (!validation.isValid) {
          throw new Error(validation.errors.join(', '));
        }
        return true;
      }),
    body('fullName')
      .isLength({ min: 2, max: 50 })
      .withMessage('Full name must be 2-50 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('Full name can only contain letters and spaces'),
    body('phone')
      .isMobilePhone('any')
      .withMessage('Please enter a valid phone number'),
    body('country')
      .isLength({ min: 2, max: 2 })
      .isIn(['ZW'])
      .withMessage('Country must be ZW (Zimbabwe)'),
    body('city')
      .isLength({ min: 2, max: 50 })
      .withMessage('City must be 2-50 characters')
      .matches(/^[a-zA-Z\s]+$/)
      .withMessage('City can only contain letters and spaces')
  ],

  login: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please enter a valid email'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],

  priceSubmission: [
    body('item')
      .isLength({ min: 2, max: 100 })
      .withMessage('Item name must be 2-100 characters')
      .escape(),
    body('category')
      .isIn(['grains', 'veg', 'fruit', 'meat', 'dairy', 'fuel', 'cooking', 'other'])
      .withMessage('Invalid category'),
    body('price.amount')
      .isFloat({ min: 0, max: 1000000 })
      .withMessage('Price must be between 0 and 1,000,000'),
    body('price.currency')
      .isLength({ min: 3, max: 3 })
      .withMessage('Currency must be a valid 3-letter code'),
    body('unit')
      .isLength({ min: 1, max: 20 })
      .withMessage('Unit must be 1-20 characters')
      .escape(),
    body('market.name')
      .isLength({ min: 2, max: 100 })
      .withMessage('Market name must be 2-100 characters')
      .escape(),
    body('market.coordinates')
      .isArray({ min: 2, max: 2 })
      .withMessage('Coordinates must be [longitude, latitude]'),
    body('market.coordinates.*')
      .isFloat({ min: -180, max: 180 })
      .withMessage('Invalid coordinates'),
    body('market.city')
      .isLength({ min: 2, max: 50 })
      .withMessage('City must be 2-50 characters')
      .escape(),
    body('market.country')
      .isIn(['ZW'])
      .withMessage('Only Zimbabwe markets are supported'),
    body('notes')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Notes must be less than 500 characters')
      .escape()
  ]
};

// Security audit middleware
export const securityAudit = (req, res, next) => {
  const auditData = {
    timestamp: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    method: req.method,
    url: req.originalUrl,
    userId: req.user?.id,
    suspicious: false
  };

  // Check for suspicious patterns
  const suspiciousPatterns = [
    /\.\./,  // Path traversal
    /<script/i,  // XSS attempt
    /union.*select/i,  // SQL injection attempt
    /javascript:/i,  // JavaScript protocol
    /on\w+=/i  // Event handlers
  ];

  const requestString = JSON.stringify(req.body) + req.originalUrl;
  auditData.suspicious = suspiciousPatterns.some(pattern => pattern.test(requestString));

  // Log security events
  if (auditData.suspicious || req.path.includes('/auth')) {
    console.warn('Security Audit:', auditData);
    
    // In production, send to security monitoring service
    if (process.env.NODE_ENV === 'production') {
      // TODO: Send to security monitoring service
    }
  }

  next();
};

// Account lockout tracking (in production, use Redis)
const failedAttempts = new Map();

export const accountLockout = async (req, res, next) => {
  const email = req.body?.email;
  const ip = req.ip;
  const key = `${email}:${ip}`;

  if (failedAttempts.has(key)) {
    const attempts = failedAttempts.get(key);
    
    if (attempts.count >= 5 && attempts.lockUntil > Date.now()) {
      const remainingTime = Math.ceil((attempts.lockUntil - Date.now()) / 60000);
      return res.status(429).json({
        success: false,
        message: `Account temporarily locked. Try again in ${remainingTime} minutes.`,
        lockoutRemaining: remainingTime * 60 // seconds
      });
    }
  }

  next();
};

export const recordFailedAttempt = (email, ip) => {
  const key = `${email}:${ip}`;
  const current = failedAttempts.get(key) || { count: 0, lockUntil: 0 };
  
  current.count++;
  
  if (current.count >= 5) {
    current.lockUntil = Date.now() + (15 * 60 * 1000); // 15 minutes
  }
  
  failedAttempts.set(key, current);
  
  // Clean up old entries
  setTimeout(() => {
    if (failedAttempts.has(key) && failedAttempts.get(key).lockUntil < Date.now()) {
      failedAttempts.delete(key);
    }
  }, 15 * 60 * 1000); // 15 minutes
};

export const clearFailedAttempts = (email, ip) => {
  const key = `${email}:${ip}`;
  failedAttempts.delete(key);
};
