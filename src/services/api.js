const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('accessToken');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('accessToken', token);
  }

  removeToken() {
    this.token = null;
    localStorage.removeItem('accessToken');
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Authentication
  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    if (data.success) {
      this.setToken(data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.data.user));
    }
    
    return data;
  }

  async register(userData) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    
    if (data.success) {
      this.setToken(data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.data.user));
    }
    
    return data;
  }

  async logout() {
    this.removeToken();
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  // Prices
  async getPrices(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/prices?${queryString}`);
  }

  async getNearbyPrices(lat, lng, radius = 10, category = '') {
    const params = new URLSearchParams({ lat, lng, radius, category });
    return this.request(`/prices/nearby?${params}`);
  }

  async getPriceHistory(itemName, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/prices/history/${itemName}?${queryString}`);
  }

  async submitPrice(priceData) {
    return this.request('/prices', {
      method: 'POST',
      body: JSON.stringify(priceData)
    });
  }

  async voteOnPrice(priceId, helpful) {
    return this.request(`/prices/${priceId}/vote`, {
      method: 'POST',
      body: JSON.stringify({ helpful })
    });
  }

  async getPriceStats(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/prices/stats/overview?${queryString}`);
  }

  // Markets
  async getMarkets(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/markets?${queryString}`);
  }

  async getNearbyMarkets(lat, lng, radius = 10) {
    const params = new URLSearchParams({ lat, lng, radius });
    return this.request(`/markets/nearby?${params}`);
  }

  async getMarket(marketId) {
    return this.request(`/markets/${marketId}`);
  }

  // Vendors
  async getVendors(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/vendors?${queryString}`);
  }

  async getVendor(vendorId) {
    return this.request(`/vendors/${vendorId}`);
  }

  async updateVendorProfile(profileData) {
    return this.request('/vendors/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
  }

  async rateVendor(vendorId, rating, review) {
    return this.request(`/vendors/${vendorId}/rate`, {
      method: 'POST',
      body: JSON.stringify({ rating, review })
    });
  }

  // Analytics
  async getPriceTrends(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/analytics/trends?${queryString}`);
  }

  async getMarketInsights(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(`/analytics/insights?${queryString}`);
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

export default new ApiService();
