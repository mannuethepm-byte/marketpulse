import { useState, useEffect } from 'react';
import { Star, Plus, X, TrendingUp, TrendingDown, Minus, Bell, BellOff } from 'lucide-react';
import { useTheme } from '../hooks/useTheme.js';
import useStore from '../store/useStore.js';

export const Favorites = () => {
  const { themeConfig } = useTheme();
  const { user, isAuthenticated, currentPrices } = useStore();
  const [favorites, setFavorites] = useState([]);
  const [showAddFavorite, setShowAddFavorite] = useState(false);
  const [newFavorite, setNewFavorite] = useState({
    itemName: '',
    market: '',
    category: 'all',
    alertEnabled: true
  });

  // Load favorites from localStorage
  useEffect(() => {
    if (isAuthenticated) {
      const saved = localStorage.getItem(`marketpulse-favorites-${user.id}`);
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    }
  }, [isAuthenticated, user]);

  // Save favorites to localStorage
  const saveFavorites = (updatedFavorites) => {
    setFavorites(updatedFavorites);
    if (isAuthenticated) {
      localStorage.setItem(`marketpulse-favorites-${user.id}`, JSON.stringify(updatedFavorites));
    }
  };

  const handleAddFavorite = () => {
    if (!newFavorite.itemName) return;

    // Find matching price data
    const matchingItem = currentPrices.find(item => 
      item.item.toLowerCase().includes(newFavorite.itemName.toLowerCase()) &&
      (!newFavorite.market || item.market?.name === newFavorite.market)
    );

    const favorite = {
      id: Date.now(),
      itemName: newFavorite.itemName,
      market: newFavorite.market || 'Any Market',
      category: newFavorite.category,
      alertEnabled: newFavorite.alertEnabled,
      currentPrice: matchingItem?.price || null,
      trend: matchingItem?.trend || 'stable',
      change: matchingItem?.priceChangePercent || 0,
      lastUpdated: matchingItem ? new Date().toISOString() : null,
      addedDate: new Date().toISOString().split('T')[0],
      image: matchingItem?.image || null
    };

    const updatedFavorites = [...favorites, favorite];
    saveFavorites(updatedFavorites);

    setNewFavorite({
      itemName: '',
      market: '',
      category: 'all',
      alertEnabled: true
    });
    setShowAddFavorite(false);
  };

  const handleRemoveFavorite = (favoriteId) => {
    const updatedFavorites = favorites.filter(fav => fav.id !== favoriteId);
    saveFavorites(updatedFavorites);
  };

  const handleToggleAlert = (favoriteId) => {
    const updatedFavorites = favorites.map(fav => 
      fav.id === favoriteId 
        ? { ...fav, alertEnabled: !fav.alertEnabled }
        : fav
    );
    saveFavorites(updatedFavorites);
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUp size={16} style={{ color: '#ef4444' }} />;
      case 'down': return <TrendingUp size={16} style={{ color: '#40916c', transform: 'rotate(180deg)' }} />;
      default: return <Minus size={16} style={{ color: themeConfig.colors.textSecondary }} />;
    }
  };

  const getChangeColor = (change) => {
    if (change > 0) return '#ef4444';
    if (change < 0) return '#40916c';
    return themeConfig.colors.textSecondary;
  };

  // Update favorite prices with latest data
  useEffect(() => {
    if (currentPrices.length > 0 && favorites.length > 0) {
      const updatedFavorites = favorites.map(favorite => {
        const matchingItem = currentPrices.find(item => 
          item.item.toLowerCase().includes(favorite.itemName.toLowerCase()) &&
          (favorite.market === 'Any Market' || item.market?.name === favorite.market)
        );

        if (matchingItem) {
          return {
            ...favorite,
            currentPrice: matchingItem.price,
            trend: matchingItem.trend,
            change: matchingItem.priceChangePercent,
            lastUpdated: new Date().toISOString(),
            image: matchingItem.image
          };
        }
        return favorite;
      });

      // Only update if there are actual changes
      const hasChanges = updatedFavorites.some((fav, index) => 
        JSON.stringify(fav.currentPrice) !== JSON.stringify(favorites[index].currentPrice)
      );

      if (hasChanges) {
        saveFavorites(updatedFavorites);
      }
    }
  }, [currentPrices]);

  if (!isAuthenticated) {
    return (
      <div style={{
        padding: '20px',
        textAlign: 'center',
        color: themeConfig.colors.textSecondary
      }}>
        <Star size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
        <h3 style={{ marginBottom: '8px' }}>Sign in to save favorites</h3>
        <p>Keep track of items you care about and get price updates</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <h2 style={{ 
          color: themeConfig.colors.text,
          margin: 0,
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Star size={24} />
          Favorites
        </h2>
        <button
          onClick={() => setShowAddFavorite(true)}
          style={{
            background: themeConfig.colors.primary,
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600'
          }}
        >
          <Plus size={16} />
          Add Favorite
        </button>
      </div>

      {/* Add Favorite Modal */}
      {showAddFavorite && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: themeConfig.colors.surface,
            borderRadius: '16px',
            padding: '24px',
            width: '90%',
            maxWidth: '500px',
            border: `1px solid ${themeConfig.colors.border}`
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <h3 style={{ margin: 0, color: themeConfig.colors.text }}>
                Add to Favorites
              </h3>
              <button
                onClick={() => setShowAddFavorite(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  color: themeConfig.colors.textSecondary
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontSize: '12px', 
                  fontWeight: '600',
                  color: themeConfig.colors.textSecondary,
                  textTransform: 'uppercase'
                }}>
                  Item Name
                </label>
                <input
                  type="text"
                  value={newFavorite.itemName}
                  onChange={(e) => setNewFavorite({...newFavorite, itemName: e.target.value})}
                  placeholder="e.g., Maize Meal, Tomatoes"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `1px solid ${themeConfig.colors.border}`,
                    borderRadius: '8px',
                    background: themeConfig.colors.background,
                    color: themeConfig.colors.text,
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '4px', 
                  fontSize: '12px', 
                  fontWeight: '600',
                  color: themeConfig.colors.textSecondary,
                  textTransform: 'uppercase'
                }}>
                  Market (Optional)
                </label>
                <input
                  type="text"
                  value={newFavorite.market}
                  onChange={(e) => setNewFavorite({...newFavorite, market: e.target.value})}
                  placeholder="e.g., Mbare Musika"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: `1px solid ${themeConfig.colors.border}`,
                    borderRadius: '8px',
                    background: themeConfig.colors.background,
                    color: themeConfig.colors.text,
                    fontSize: '14px'
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  id="alertEnabled"
                  checked={newFavorite.alertEnabled}
                  onChange={(e) => setNewFavorite({...newFavorite, alertEnabled: e.target.checked})}
                  style={{ cursor: 'pointer' }}
                />
                <label 
                  htmlFor="alertEnabled"
                  style={{ 
                    cursor: 'pointer',
                    color: themeConfig.colors.text,
                    fontSize: '14px'
                  }}
                >
                  Enable price alerts for this item
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setShowAddFavorite(false)}
                  style={{
                    background: 'none',
                    border: `1px solid ${themeConfig.colors.border}`,
                    borderRadius: '8px',
                    padding: '12px 24px',
                    color: themeConfig.colors.text,
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddFavorite}
                  disabled={!newFavorite.itemName}
                  style={{
                    background: themeConfig.colors.primary,
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 24px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    opacity: !newFavorite.itemName ? 0.5 : 1
                  }}
                >
                  Add Favorite
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Favorites List */}
      {favorites.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: themeConfig.colors.textSecondary
        }}>
          <Star size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
          <h3 style={{ marginBottom: '8px' }}>No favorites yet</h3>
          <p>Add items to your favorites to track their prices easily</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {favorites.map(favorite => (
            <div
              key={favorite.id}
              style={{
                background: themeConfig.colors.surface,
                border: `1px solid ${themeConfig.colors.border}`,
                borderRadius: '12px',
                padding: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {favorite.image ? (
                  <img 
                    src={favorite.image} 
                    alt={favorite.itemName}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    background: themeConfig.colors.background,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Star size={20} style={{ color: themeConfig.colors.primary }} />
                  </div>
                )}
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ 
                    fontWeight: '600', 
                    color: themeConfig.colors.text,
                    marginBottom: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    {favorite.itemName}
                    {favorite.alertEnabled && (
                      <Bell size={14} style={{ color: themeConfig.colors.primary }} />
                    )}
                  </div>
                  <div style={{ 
                    fontSize: '14px', 
                    color: themeConfig.colors.textSecondary,
                    marginBottom: '4px'
                  }}>
                    {favorite.market}
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    color: themeConfig.colors.textSecondary
                  }}>
                    Added {favorite.addedDate}
                    {favorite.lastUpdated && ` • Updated ${new Date(favorite.lastUpdated).toLocaleDateString()}`}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {favorite.currentPrice ? (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ 
                      fontWeight: '700', 
                      fontSize: '16px',
                      color: themeConfig.colors.text,
                      marginBottom: '2px'
                    }}>
                      {favorite.currentPrice.amount} {favorite.currentPrice.currency}
                    </div>
                    <div style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '12px',
                      color: getChangeColor(favorite.change)
                    }}>
                      {getTrendIcon(favorite.trend)}
                      {favorite.change !== 0 && `${Math.abs(favorite.change).toFixed(1)}%`}
                    </div>
                  </div>
                ) : (
                  <div style={{
                    fontSize: '14px',
                    color: themeConfig.colors.textSecondary,
                    textAlign: 'right'
                  }}>
                    No current data
                  </div>
                )}

                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    onClick={() => handleToggleAlert(favorite.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '6px',
                      color: favorite.alertEnabled ? themeConfig.colors.primary : themeConfig.colors.textSecondary,
                      borderRadius: '6px'
                    }}
                    title={favorite.alertEnabled ? 'Disable alerts' : 'Enable alerts'}
                  >
                    {favorite.alertEnabled ? <Bell size={16} /> : <BellOff size={16} />}
                  </button>
                  
                  <button
                    onClick={() => handleRemoveFavorite(favorite.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '6px',
                      color: themeConfig.colors.textSecondary,
                      borderRadius: '6px'
                    }}
                    title="Remove from favorites"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
