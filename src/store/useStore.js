import { create } from 'zustand';
import api from '../services/api.js';

const useStore = create((set, get) => ({
  // Auth state
  user: api.getCurrentUser(),
  isAuthenticated: !!api.getCurrentUser(),
  loading: false,
  error: null,

  // Prices data
  prices: [],
  currentPrices: [],
  priceStats: null,

  // Markets data
  markets: [],
  nearbyMarkets: [],

  // Vendors data
  vendors: [],

  // UI state
  selectedCountry: 'ALL',
  selectedCategory: null,

  // Auth actions
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await api.login(email, password);
      if (response.success) {
        set({ 
          user: response.data.user, 
          isAuthenticated: true,
          loading: false 
        });
      }
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.register(userData);
      if (response.success) {
        set({ 
          user: response.data.user, 
          isAuthenticated: true,
          loading: false 
        });
      }
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  logout: () => {
    api.logout();
    set({ 
      user: null, 
      isAuthenticated: false,
      error: null 
    });
  },

  // Price actions
  fetchPrices: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.getPrices(params);
      if (response.success) {
        set({ 
          prices: response.data.prices,
          loading: false 
        });
      }
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  fetchCurrentPrices: async (country = 'ALL') => {
    set({ loading: true, error: null });
    try {
      const params = country !== 'ALL' ? { country, limit: 50 } : { limit: 50 };
      const response = await api.getPrices(params);
      if (response.success) {
        set({ 
          currentPrices: response.data.prices,
          loading: false 
        });
      }
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  submitPrice: async (priceData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.submitPrice(priceData);
      if (response.success) {
        // Refresh prices after submission
        const { selectedCountry } = get();
        get().fetchCurrentPrices(selectedCountry);
      }
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  voteOnPrice: async (priceId, helpful) => {
    try {
      const response = await api.voteOnPrice(priceId, helpful);
      if (response.success) {
        // Update local prices to reflect the vote
        const { currentPrices } = get();
        const updatedPrices = currentPrices.map(price => 
          price._id === priceId 
            ? { ...price, helpfulVotes: response.data.helpfulVotes, reports: response.data.reports }
            : price
        );
        set({ currentPrices: updatedPrices });
      }
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  fetchPriceStats: async (params = {}) => {
    try {
      const response = await api.getPriceStats(params);
      if (response.success) {
        set({ priceStats: response.data });
      }
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Market actions
  fetchMarkets: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.getMarkets(params);
      if (response.success) {
        set({ 
          markets: response.data.markets,
          loading: false 
        });
      }
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  fetchNearbyMarkets: async (lat, lng, radius = 10) => {
    try {
      const response = await api.getNearbyMarkets(lat, lng, radius);
      if (response.success) {
        set({ nearbyMarkets: response.data.markets });
      }
      return response;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Vendor actions
  fetchVendors: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await api.getVendors(params);
      if (response.success) {
        set({ 
          vendors: response.data.vendors,
          loading: false 
        });
      }
      return response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // UI actions
  setSelectedCountry: (country) => {
    set({ selectedCountry: country });
    get().fetchCurrentPrices(country);
  },

  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
  },

  clearError: () => {
    set({ error: null });
  }
}));

export default useStore;
