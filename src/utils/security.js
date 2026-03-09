// Frontend security utilities

// Password strength validation
export const validatePasswordStrength = (password) => {
  const minLength = 12;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  const noCommonPatterns = !/(.)\1{2,}/.test(password);
  
  const errors = [];
  if (password.length < minLength) errors.push('At least 12 characters');
  if (!hasUpperCase) errors.push('Uppercase letters');
  if (!hasLowerCase) errors.push('Lowercase letters');
  if (!hasNumbers) errors.push('Numbers');
  if (!hasSpecialChar) errors.push('Special characters');
  if (!noCommonPatterns) errors.push('No 3+ consecutive identical characters');
  
  const strength = calculateStrength(password);
  
  return {
    isValid: errors.length === 0,
    strength,
    errors,
    suggestions: getSecuritySuggestions(password)
  };
};

const calculateStrength = (password) => {
  let score = 0;
  
  // Length scoring
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  
  // Character variety
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
  
  // Complexity bonus
  if (/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
    score += 1;
  }
  
  return Math.min(score, 5);
};

const getSecuritySuggestions = (password) => {
  const suggestions = [];
  
  if (password.length < 12) {
    suggestions.push('Use a longer password (12+ characters)');
  }
  
  if (!/[A-Z]/.test(password)) {
    suggestions.push('Add uppercase letters');
  }
  
  if (!/[a-z]/.test(password)) {
    suggestions.push('Add lowercase letters');
  }
  
  if (!/\d/.test(password)) {
    suggestions.push('Add numbers');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    suggestions.push('Add special characters');
  }
  
  // Check for common patterns
  if (/(.)\1{2,}/.test(password)) {
    suggestions.push('Avoid repeating characters');
  }
  
  if (/123|abc|qwe|password/i.test(password)) {
    suggestions.push('Avoid common patterns');
  }
  
  return suggestions;
};

// XSS protection
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .replace(/&lt;/g, '&lt;')
    .replace(/&gt;/g, '&gt;')
    .replace(/&amp;/g, '&amp;')
    .replace(/&quot;/g, '&quot;')
    .trim();
};

// CSRF protection
export const generateCSRFToken = () => {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

// Secure storage
export const secureStorage = {
  setItem: (key, value) => {
    try {
      const encrypted = btoa(JSON.stringify(value));
      localStorage.setItem(key, encrypted);
    } catch (error) {
      console.error('Storage error:', error);
    }
  },
  
  getItem: (key) => {
    try {
      const encrypted = localStorage.getItem(key);
      if (!encrypted) return null;
      return JSON.parse(atob(encrypted));
    } catch (error) {
      console.error('Storage error:', error);
      return null;
    }
  },
  
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Storage error:', error);
    }
  }
};

// Rate limiting for frontend
export const createRateLimiter = (maxRequests, windowMs) => {
  const requests = new Map();
  
  return (key) => {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Clean old entries
    for (const [k, timestamps] of requests.entries()) {
      const validTimestamps = timestamps.filter(t => t > windowStart);
      if (validTimestamps.length === 0) {
        requests.delete(k);
      } else {
        requests.set(k, validTimestamps);
      }
    }
    
    // Check current requests
    const userRequests = requests.get(key) || [];
    
    if (userRequests.length >= maxRequests) {
      return false;
    }
    
    // Add current request
    userRequests.push(now);
    requests.set(key, userRequests);
    
    return true;
  };
};

// Create rate limiters for different actions
export const rateLimiters = {
  login: createRateLimiter(5, 15 * 60 * 1000), // 5 attempts per 15 minutes
  register: createRateLimiter(3, 60 * 60 * 1000), // 3 attempts per hour
  priceSubmission: createRateLimiter(20, 60 * 60 * 1000), // 20 submissions per hour
  upload: createRateLimiter(10, 60 * 60 * 1000), // 10 uploads per hour
};

// Session security
export const sessionSecurity = {
  checkSession: () => {
    const token = localStorage.getItem('accessToken');
    const refreshTime = localStorage.getItem('tokenRefreshTime');
    
    if (!token) return false;
    
    // Check if token needs refresh (every 10 minutes)
    if (refreshTime && Date.now() - parseInt(refreshTime) > 10 * 60 * 1000) {
      return 'refresh_needed';
    }
    
    return true;
  },
  
  setRefreshTime: () => {
    localStorage.setItem('tokenRefreshTime', Date.now().toString());
  },
  
  clearSession: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('tokenRefreshTime');
  }
};

// Input validation patterns
export const validationPatterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[\d\s\-\(\)]+$/,
  username: /^[a-zA-Z0-9_]{3,30}$/,
  price: /^\d+(\.\d{1,2})?$/,
  coordinates: /^-?\d+\.?\d*,-?\d+\.?\d*$/,
  itemName: /^[a-zA-Z0-9\s\-\.]{2,100}$/,
  marketName: /^[a-zA-Z0-9\s\-\.\']{2,100}$/
};

// Validate input against patterns
export const validateInput = (value, pattern) => {
  return validationPatterns[pattern]?.test(value) || false;
};

// Security headers for API requests
export const getSecureHeaders = (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  };
  
  if (includeAuth) {
    const token = localStorage.getItem('accessToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  
  return headers;
};

// Error handling for security
export const handleSecurityError = (error, context = '') => {
  console.error(`Security error in ${context}:`, error);
  
  // Log security events (in production, send to monitoring service)
  if (process.env.NODE_ENV === 'production') {
    // TODO: Send to security monitoring service
  }
  
  // Clear session on authentication errors
  if (error.status === 401 || error.status === 403) {
    sessionSecurity.clearSession();
    window.location.href = '/login';
  }
  
  return {
    success: false,
    message: error.message || 'Security error occurred',
    code: error.status || 500
  };
};

// Biometric authentication support
export const biometricAuth = {
  isSupported: () => {
    return 'credentials' in navigator;
  },
  
  authenticate: async (prompt = 'Authenticate to access MarketPulse') => {
    if (!biometricAuth.isSupported()) {
      throw new Error('Biometric authentication not supported');
    }
    
    try {
      const credential = await navigator.credentials.get({
        publicKey: {
          challenge: new Uint8Array(32),
          allowCredentials: [],
          userVerification: 'required',
          timeout: 60000
        }
      });
      
      return credential;
    } catch (error) {
      throw new Error('Biometric authentication failed');
    }
  }
};

// Content Security Policy helper
export const getCSPNonce = () => {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};
