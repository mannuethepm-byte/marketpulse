import { useState, useEffect, useRef } from 'react';
import { Search, Clock, TrendingUp, MapPin, Star } from 'lucide-react';
import { useTheme } from '../hooks/useTheme.js';
import useStore from '../store/useStore.js';

export const SearchAutocomplete = ({ placeholder = "Search items, markets, or cities..." }) => {
  const { themeConfig } = useTheme();
  const { currentPrices, fetchPrices } = useStore();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef(null);
  const inputRef = useRef(null);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('marketpulse-recent-searches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Filter suggestions based on query
  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    
    // Simulate API call delay
    const timer = setTimeout(() => {
      const filtered = currentPrices
        .filter(item => 
          item.item.toLowerCase().includes(query.toLowerCase()) ||
          item.market?.name?.toLowerCase().includes(query.toLowerCase()) ||
          item.market?.city?.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 8)
        .map(item => ({
          type: 'item',
          title: item.item,
          subtitle: `${item.market?.name}, ${item.market?.city}`,
          price: item.price,
          trend: item.trend,
          change: item.priceChangePercent,
          image: item.image,
          category: item.category
        }));

      // Add market suggestions
      const marketSuggestions = [...new Set(currentPrices.map(item => item.market?.name))]
        .filter(market => market?.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 3)
        .map(marketName => {
          const marketItems = currentPrices.filter(item => item.market?.name === marketName);
          return {
            type: 'market',
            title: marketName,
            subtitle: `${marketItems.length} items • ${marketItems[0]?.market?.city}`,
            itemCount: marketItems.length,
            city: marketItems[0]?.market?.city
          };
        });

      // Add city suggestions
      const citySuggestions = [...new Set(currentPrices.map(item => item.market?.city))]
        .filter(city => city?.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 3)
        .map(cityName => {
          const cityItems = currentPrices.filter(item => item.market?.city === cityName);
          return {
            type: 'city',
            title: cityName,
            subtitle: `${cityItems.length} items from ${cityItems.length} markets`,
            itemCount: cityItems.length,
            markets: [...new Set(cityItems.map(item => item.market?.name))].length
          };
        });

      const allSuggestions = [...filtered, ...marketSuggestions, ...citySuggestions];
      setSuggestions(allSuggestions);
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, currentPrices]);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (searchTerm = query) => {
    if (!searchTerm.trim()) return;

    // Add to recent searches
    const newRecent = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 5);
    setRecentSearches(newRecent);
    localStorage.setItem('marketpulse-recent-searches', JSON.stringify(newRecent));

    // Perform search (in real app, this would navigate to search results)
    fetchPrices({ item: searchTerm });
    setIsOpen(false);
    
    // Focus back to input
    inputRef.current?.blur();
  };

  const handleSuggestionClick = (suggestion) => {
    let searchTerm = '';
    
    switch (suggestion.type) {
      case 'item':
        searchTerm = suggestion.title;
        break;
      case 'market':
        searchTerm = suggestion.title;
        break;
      case 'city':
        searchTerm = suggestion.title;
        break;
      default:
        searchTerm = suggestion.title;
    }

    setQuery(searchTerm);
    handleSearch(searchTerm);
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUp size={14} style={{ color: '#ef4444' }} />;
      case 'down': return <TrendingUp size={14} style={{ color: '#40916c', transform: 'rotate(180deg)' }} />;
      default: return null;
    }
  };

  const getSuggestionIcon = (type) => {
    switch (type) {
      case 'item': return null; // Will use item image
      case 'market': return <MapPin size={16} style={{ color: themeConfig.colors.textSecondary }} />;
      case 'city': return <MapPin size={16} style={{ color: themeConfig.colors.textSecondary }} />;
      default: return <Search size={16} />;
    }
  };

  return (
    <div ref={searchRef} style={{ position: 'relative', width: '100%' }}>
      <div style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center'
      }}>
        <Search 
          size={16} 
          style={{ 
            position: 'absolute', 
            left: '14px', 
            color: themeConfig.colors.textSecondary,
            zIndex: 1 
          }} 
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch();
            } else if (e.key === 'Escape') {
              setIsOpen(false);
            }
          }}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: '13px 14px 13px 40px',
            border: `1.5px solid ${themeConfig.colors.border}`,
            borderRadius: '14px',
            background: themeConfig.colors.background,
            color: themeConfig.colors.text,
            fontSize: '14px',
            outline: 'none',
            transition: 'border-color 0.2s ease'
          }}
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(true);
              inputRef.current?.focus();
            }}
            style={{
              position: 'absolute',
              right: '12px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              color: themeConfig.colors.textSecondary,
              borderRadius: '4px'
            }}
          >
            ×
          </button>
        )}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: themeConfig.colors.surface,
          border: `1px solid ${themeConfig.colors.border}`,
          borderRadius: '12px',
          marginTop: '8px',
          maxHeight: '400px',
          overflowY: 'auto',
          zIndex: 1000,
          boxShadow: `0 4px 20px ${themeConfig.colors.shadow}`
        }}>
          {/* Recent Searches */}
          {query.length < 2 && recentSearches.length > 0 && (
            <div>
              <div style={{
                padding: '12px 16px',
                fontSize: '12px',
                fontWeight: '600',
                color: themeConfig.colors.textSecondary,
                textTransform: 'uppercase',
                borderBottom: `1px solid ${themeConfig.colors.border}`
              }}>
                Recent Searches
              </div>
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(search)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: themeConfig.colors.text,
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = themeConfig.colors.background;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                  }}
                >
                  <Clock size={16} style={{ color: themeConfig.colors.textSecondary }} />
                  <span>{search}</span>
                </button>
              ))}
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div style={{
              padding: '20px',
              textAlign: 'center',
              color: themeConfig.colors.textSecondary
            }}>
              Searching...
            </div>
          )}

          {/* Suggestions */}
          {!isLoading && suggestions.length > 0 && (
            <div>
              {query.length >= 2 && (
                <div style={{
                  padding: '12px 16px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: themeConfig.colors.textSecondary,
                  textTransform: 'uppercase',
                  borderBottom: `1px solid ${themeConfig.colors.border}`
                }}>
                  Suggestions
                </div>
              )}
              {suggestions.map((suggestion, index) => (
                <button
                  key={`${suggestion.type}-${index}`}
                  onClick={() => handleSuggestionClick(suggestion)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: themeConfig.colors.text,
                    transition: 'background-color 0.2s ease',
                    borderBottom: index < suggestions.length - 1 ? `1px solid ${themeConfig.colors.border}` : 'none'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = themeConfig.colors.background;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                  }}
                >
                  {suggestion.type === 'item' && suggestion.image ? (
                    <img 
                      src={suggestion.image} 
                      alt={suggestion.title}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '6px',
                      background: themeConfig.colors.background,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {getSuggestionIcon(suggestion.type)}
                    </div>
                  )}
                  
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontWeight: '600',
                      marginBottom: '2px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {suggestion.title}
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: themeConfig.colors.textSecondary,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {suggestion.subtitle}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {suggestion.price && (
                      <div style={{
                        fontSize: '14px',
                        fontWeight: '700',
                        color: themeConfig.colors.text
                      }}>
                        {suggestion.price.amount} {suggestion.price.currency}
                      </div>
                    )}
                    
                    {suggestion.trend && getTrendIcon(suggestion.trend)}
                    
                    {suggestion.itemCount && (
                      <div style={{
                        fontSize: '12px',
                        color: themeConfig.colors.textSecondary,
                        background: themeConfig.colors.background,
                        padding: '2px 8px',
                        borderRadius: '12px'
                      }}>
                        {suggestion.itemCount}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* No Results */}
          {!isLoading && query.length >= 2 && suggestions.length === 0 && (
            <div style={{
              padding: '20px',
              textAlign: 'center',
              color: themeConfig.colors.textSecondary
            }}>
              No results found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchAutocomplete;
