import { useState, useEffect } from 'react';
import { Bell, BellRing, Plus, X, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useTheme } from '../hooks/useTheme.js';
import useStore from '../store/useStore.js';

export const PriceAlerts = () => {
  const { themeConfig } = useTheme();
  const { user, isAuthenticated } = useStore();
  const [alerts, setAlerts] = useState([]);
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [newAlert, setNewAlert] = useState({
    itemName: '',
    category: 'all',
    condition: 'above', // above, below, change
    threshold: '',
    market: '',
    country: 'ALL',
    notificationMethod: 'email' // email, sms, push
  });

  // Mock alerts data - in real app, this would come from API
  useEffect(() => {
    if (isAuthenticated) {
      setAlerts([
        {
          id: 1,
          itemName: 'Maize Meal',
          condition: 'above',
          threshold: 'USD 1.50',
          market: 'Mbare Musika',
          country: 'ZW',
          status: 'active',
          lastTriggered: '2024-03-08',
          created: '2024-03-01'
        },
        {
          id: 2,
          itemName: 'Tomatoes',
          condition: 'below',
          threshold: 'USD 0.70',
          market: 'Any',
          country: 'ZW',
          status: 'active',
          lastTriggered: null,
          created: '2024-03-05'
        }
      ]);
    }
  }, [isAuthenticated]);

  const handleCreateAlert = () => {
    if (!newAlert.itemName || !newAlert.threshold) return;

    const alert = {
      id: Date.now(),
      ...newAlert,
      status: 'active',
      created: new Date().toISOString().split('T')[0],
      lastTriggered: null
    };

    setAlerts([...alerts, alert]);
    setNewAlert({
      itemName: '',
      category: 'all',
      condition: 'above',
      threshold: '',
      market: '',
      country: 'ALL',
      notificationMethod: 'email'
    });
    setShowCreateAlert(false);
  };

  const handleDeleteAlert = (alertId) => {
    setAlerts(alerts.filter(alert => alert.id !== alertId));
  };

  const getConditionIcon = (condition) => {
    switch (condition) {
      case 'above': return <TrendingUp size={16} style={{ color: themeConfig.colors.secondary }} />;
      case 'below': return <TrendingDown size={16} style={{ color: themeConfig.colors.primary }} />;
      case 'change': return <Minus size={16} style={{ color: themeConfig.colors.textSecondary }} />;
      default: return <Bell size={16} />;
    }
  };

  const getConditionText = (condition) => {
    switch (condition) {
      case 'above': return 'goes above';
      case 'below': return 'drops below';
      case 'change': return 'changes by';
      default: return 'reaches';
    }
  };

  if (!isAuthenticated) {
    return (
      <div style={{
        padding: '20px',
        textAlign: 'center',
        color: themeConfig.colors.textSecondary
      }}>
        <Bell size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
        <h3 style={{ marginBottom: '8px' }}>Sign in to create price alerts</h3>
        <p>Get notified when prices change for items you care about</p>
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
          <BellRing size={24} />
          Price Alerts
        </h2>
        <button
          onClick={() => setShowCreateAlert(true)}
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
          New Alert
        </button>
      </div>

      {/* Create Alert Modal */}
      {showCreateAlert && (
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
                Create Price Alert
              </h3>
              <button
                onClick={() => setShowCreateAlert(false)}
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
                  value={newAlert.itemName}
                  onChange={(e) => setNewAlert({...newAlert, itemName: e.target.value})}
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '4px', 
                    fontSize: '12px', 
                    fontWeight: '600',
                    color: themeConfig.colors.textSecondary,
                    textTransform: 'uppercase'
                  }}>
                    Condition
                  </label>
                  <select
                    value={newAlert.condition}
                    onChange={(e) => setNewAlert({...newAlert, condition: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${themeConfig.colors.border}`,
                      borderRadius: '8px',
                      background: themeConfig.colors.background,
                      color: themeConfig.colors.text,
                      fontSize: '14px'
                    }}
                  >
                    <option value="above">Goes Above</option>
                    <option value="below">Drops Below</option>
                    <option value="change">Changes By</option>
                  </select>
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
                    Threshold
                  </label>
                  <input
                    type="text"
                    value={newAlert.threshold}
                    onChange={(e) => setNewAlert({...newAlert, threshold: e.target.value})}
                    placeholder="e.g., USD 1.20"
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
                  value={newAlert.market}
                  onChange={(e) => setNewAlert({...newAlert, market: e.target.value})}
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

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setShowCreateAlert(false)}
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
                  onClick={handleCreateAlert}
                  disabled={!newAlert.itemName || !newAlert.threshold}
                  style={{
                    background: themeConfig.colors.primary,
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 24px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    opacity: (!newAlert.itemName || !newAlert.threshold) ? 0.5 : 1
                  }}
                >
                  Create Alert
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alerts List */}
      {alerts.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: themeConfig.colors.textSecondary
        }}>
          <Bell size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
          <h3 style={{ marginBottom: '8px' }}>No active alerts</h3>
          <p>Create your first price alert to get notified about price changes</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {alerts.map(alert => (
            <div
              key={alert.id}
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
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: themeConfig.colors.background,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {getConditionIcon(alert.condition)}
                </div>
                <div>
                  <div style={{ 
                    fontWeight: '600', 
                    color: themeConfig.colors.text,
                    marginBottom: '4px'
                  }}>
                    {alert.itemName}
                  </div>
                  <div style={{ 
                    fontSize: '14px', 
                    color: themeConfig.colors.textSecondary 
                  }}>
                    Alert when price {getConditionText(alert.condition)} {alert.threshold}
                    {alert.market !== '' && ` at ${alert.market}`}
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    color: themeConfig.colors.textSecondary,
                    marginTop: '4px'
                  }}>
                    Created {alert.created}
                    {alert.lastTriggered && ` • Last triggered ${alert.lastTriggered}`}
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDeleteAlert(alert.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px',
                  color: themeConfig.colors.textSecondary,
                  borderRadius: '6px'
                }}
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PriceAlerts;
