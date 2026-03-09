
import { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from "recharts";
import {
  TrendingUp, TrendingDown, MapPin, Bell, Plus, Search, Star,
  ChevronRight, ArrowUp, ArrowDown, ShoppingBasket, User,
  Home, BarChart2, AlertTriangle, Store, X, Check, Filter,
  Minus, Globe, Camera, Clock, ThumbsUp, Share2, ChevronDown, Flame
} from "lucide-react";

const style = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=Instrument+Sans:wght@400;500;600&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root {
    --jungle: #0d2b1a; --forest: #1a4a2e; --moss: #2d6a4f; --leaf: #40916c;
    --mint: #74c69d; --cream: #fef9ef; --parchment: #f5edd6; --amber: #f4a228;
    --fire: #e76f1b; --rust: #c1440e; --gold: #fbbf24; --red: #ef4444;
    --muted: #8a9e93; --border: rgba(45,106,79,0.15);
  }
  body { font-family: 'Instrument Sans', sans-serif; background: var(--cream); color: var(--jungle); min-height: 100vh; max-width: 420px; margin: 0 auto; overflow-x: hidden; }
  h1,h2,h3,.syne { font-family: 'Syne', sans-serif; }
  .app-shell { display: flex; flex-direction: column; min-height: 100vh; background: var(--cream); }
  .topbar { background: var(--jungle); padding: 16px 20px 14px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; }
  .topbar-logo { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; color: var(--amber); letter-spacing: -0.5px; }
  .topbar-logo span { color: var(--mint); }
  .topbar-right { display: flex; gap: 12px; align-items: center; }
  .icon-btn { background: rgba(255,255,255,0.08); border: none; border-radius: 10px; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; color: white; cursor: pointer; position: relative; }
  .notif-dot { position: absolute; top: 6px; right: 6px; width: 7px; height: 7px; background: var(--fire); border-radius: 50%; border: 1px solid var(--jungle); }
  .bottom-nav { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 420px; background: var(--jungle); display: flex; padding: 10px 0 16px; z-index: 100; border-top: 1px solid rgba(255,255,255,0.06); }
  .nav-item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px; cursor: pointer; color: var(--muted); transition: color 0.2s; font-size: 10px; font-family: 'Instrument Sans', sans-serif; font-weight: 500; border: none; background: none; }
  .nav-item.active { color: var(--amber); }
  .nav-item.center-btn { position: relative; top: -20px; }
  .fab { width: 52px; height: 52px; background: linear-gradient(135deg, var(--fire), var(--amber)); border-radius: 16px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(231,111,27,0.5); border: none; cursor: pointer; color: white; }
  .scroll-area { flex: 1; overflow-y: auto; padding-bottom: 90px; }
  .scroll-area::-webkit-scrollbar { display: none; }
  .hero { background: linear-gradient(160deg, var(--jungle) 0%, var(--forest) 100%); padding: 20px 20px 28px; position: relative; overflow: hidden; }
  .hero::before { content: ''; position: absolute; top: -40px; right: -40px; width: 180px; height: 180px; background: radial-gradient(circle, rgba(244,162,40,0.15), transparent 70%); border-radius: 50%; }
  .hero-greeting { color: var(--mint); font-size: 12px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 4px; }
  .hero-title { color: white; font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 800; line-height: 1.2; margin-bottom: 16px; }
  .hero-title span { color: var(--amber); }
  .hero-stats { display: flex; gap: 10px; }
  .hero-stat { flex: 1; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1); border-radius: 14px; padding: 12px; }
  .hero-stat-val { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; color: var(--amber); line-height: 1; }
  .hero-stat-label { font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 3px; font-weight: 500; }
  .search-wrap { padding: 16px 20px 0; }
  .search-box { background: white; border: 1.5px solid var(--border); border-radius: 14px; display: flex; align-items: center; padding: 0 14px; gap: 10px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }
  .search-box input { flex: 1; border: none; outline: none; padding: 13px 0; font-family: 'Instrument Sans', sans-serif; font-size: 14px; color: var(--jungle); background: transparent; }
  .search-box input::placeholder { color: var(--muted); }
  .section { padding: 20px 20px 0; }
  .section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
  .section-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 15px; color: var(--jungle); }
  .see-all { font-size: 12px; color: var(--leaf); font-weight: 600; cursor: pointer; border: none; background: none; display: flex; align-items: center; gap: 2px; }
  .country-scroll { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
  .country-scroll::-webkit-scrollbar { display: none; }
  .country-chip { display: flex; align-items: center; gap: 5px; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: 600; white-space: nowrap; cursor: pointer; border: 1.5px solid transparent; transition: all 0.2s; }
  .country-chip.active { background: var(--jungle); color: var(--amber); border-color: var(--jungle); }
  .country-chip:not(.active) { background: white; color: var(--muted); border-color: var(--border); }
  .price-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .price-card { background: white; border-radius: 16px; padding: 14px; border: 1px solid var(--border); box-shadow: 0 2px 10px rgba(0,0,0,0.04); cursor: pointer; transition: transform 0.15s; }
  .price-card:active { transform: scale(0.97); }
  .price-card-emoji { font-size: 28px; margin-bottom: 8px; }
  .price-card-name { font-size: 12px; color: var(--muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
  .price-card-price { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 18px; color: var(--jungle); margin: 2px 0; }
  .price-card-meta { display: flex; align-items: center; justify-content: space-between; margin-top: 6px; }
  .price-badge { display: flex; align-items: center; gap: 3px; font-size: 11px; font-weight: 700; padding: 2px 6px; border-radius: 6px; }
  .badge-up { background: rgba(239,68,68,0.1); color: var(--red); }
  .badge-down { background: rgba(64,145,108,0.12); color: var(--leaf); }
  .badge-stable { background: rgba(138,158,147,0.12); color: var(--muted); }
  .reports-count { font-size: 10px; color: var(--muted); }
  .trending-list { display: flex; flex-direction: column; gap: 8px; }
  .trending-item { background: white; border-radius: 14px; padding: 12px 14px; display: flex; align-items: center; gap: 12px; border: 1px solid var(--border); }
  .trending-rank { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 13px; color: var(--muted); width: 18px; text-align: center; }
  .trending-emoji { font-size: 22px; }
  .trending-info { flex: 1; }
  .trending-name { font-size: 13px; font-weight: 600; color: var(--jungle); }
  .trending-loc { font-size: 11px; color: var(--muted); margin-top: 1px; }
  .trending-right { text-align: right; }
  .trending-price { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 14px; color: var(--jungle); }
  .trending-change { font-size: 11px; font-weight: 600; margin-top: 1px; }
  .change-up { color: var(--red); }
  .change-down { color: var(--leaf); }
  .alert-card { border-radius: 14px; padding: 14px; margin-bottom: 10px; display: flex; gap: 12px; align-items: flex-start; }
  .alert-high { background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2); }
  .alert-medium { background: rgba(244,162,40,0.08); border: 1px solid rgba(244,162,40,0.2); }
  .alert-low { background: rgba(64,145,108,0.08); border: 1px solid rgba(64,145,108,0.2); }
  .alert-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .alert-high .alert-icon { background: rgba(239,68,68,0.15); color: var(--red); }
  .alert-medium .alert-icon { background: rgba(244,162,40,0.15); color: var(--amber); }
  .alert-low .alert-icon { background: rgba(64,145,108,0.15); color: var(--leaf); }
  .alert-title { font-size: 13px; font-weight: 700; color: var(--jungle); }
  .alert-desc { font-size: 12px; color: var(--muted); margin-top: 2px; line-height: 1.4; }
  .alert-time { font-size: 10px; color: var(--muted); margin-top: 4px; }
  .chart-card { background: white; border-radius: 16px; padding: 16px; border: 1px solid var(--border); margin-bottom: 12px; }
  .chart-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }
  .chart-item-name { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 15px; }
  .chart-location { font-size: 11px; color: var(--muted); margin-top: 2px; display: flex; align-items: center; gap: 3px; }
  .chart-price { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; color: var(--jungle); }
  .chart-change { font-size: 12px; font-weight: 600; }
  .vendor-card { background: white; border-radius: 16px; padding: 16px; border: 1px solid var(--border); margin-bottom: 10px; display: flex; gap: 14px; align-items: center; }
  .vendor-avatar { width: 52px; height: 52px; border-radius: 14px; background: linear-gradient(135deg, var(--forest), var(--moss)); display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
  .vendor-name { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 14px; color: var(--jungle); }
  .vendor-meta { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .vendor-verified { display: inline-flex; align-items: center; gap: 3px; background: rgba(64,145,108,0.1); color: var(--leaf); font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 6px; margin-top: 5px; }
  .vendor-stats { display: flex; gap: 12px; margin-top: 8px; }
  .vendor-stat { font-size: 11px; color: var(--muted); }
  .vendor-stat span { font-weight: 700; color: var(--jungle); }
  .vendor-rating { margin-left: auto; display: flex; flex-direction: column; align-items: center; gap: 3px; }
  .rating-val { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; color: var(--jungle); }
  .stars { color: var(--amber); font-size: 10px; }
  .report-form { padding: 20px; }
  .form-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; color: var(--jungle); margin-bottom: 6px; }
  .form-subtitle { font-size: 13px; color: var(--muted); margin-bottom: 24px; line-height: 1.5; }
  .form-label { font-size: 11px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; display: block; }
  .form-group { margin-bottom: 18px; }
  .form-input { width: 100%; background: white; border: 1.5px solid var(--border); border-radius: 12px; padding: 13px 14px; font-family: 'Instrument Sans', sans-serif; font-size: 14px; color: var(--jungle); outline: none; transition: border-color 0.2s; }
  .form-input:focus { border-color: var(--leaf); }
  .category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .cat-btn { background: white; border: 1.5px solid var(--border); border-radius: 12px; padding: 10px 6px; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; transition: all 0.15s; }
  .cat-btn.selected { background: var(--jungle); border-color: var(--jungle); }
  .cat-btn.selected .cat-label { color: var(--amber); }
  .cat-emoji { font-size: 22px; }
  .cat-label { font-size: 10px; font-weight: 600; color: var(--muted); }
  .submit-btn { width: 100%; background: linear-gradient(135deg, var(--forest), var(--moss)); color: white; border: none; border-radius: 16px; padding: 16px; font-family: 'Syne', sans-serif; font-weight: 700; font-size: 15px; cursor: pointer; margin-top: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 16px rgba(26,74,46,0.3); transition: transform 0.15s; }
  .submit-btn:active { transform: scale(0.98); }
  .success-overlay { position: fixed; inset: 0; background: rgba(13,43,26,0.92); display: flex; align-items: center; justify-content: center; z-index: 200; animation: fadeIn 0.3s ease; }
  .success-card { background: var(--cream); border-radius: 24px; padding: 36px 28px; text-align: center; margin: 20px; animation: slideUp 0.3s ease; }
  .success-icon { width: 72px; height: 72px; background: linear-gradient(135deg, var(--forest), var(--mint)); border-radius: 22px; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
  .success-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; color: var(--jungle); margin-bottom: 8px; }
  .success-desc { font-size: 14px; color: var(--muted); line-height: 1.5; }
  .success-points { background: var(--parchment); border-radius: 12px; padding: 12px; margin: 18px 0; font-family: 'Syne', sans-serif; font-weight: 800; font-size: 18px; color: var(--amber); }
  .success-btn { width: 100%; background: var(--jungle); color: var(--amber); border: none; border-radius: 14px; padding: 14px; font-family: 'Syne', sans-serif; font-weight: 700; font-size: 14px; cursor: pointer; }
  .feed-item { background: white; border-radius: 14px; padding: 14px; margin-bottom: 10px; border: 1px solid var(--border); }
  .feed-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  .feed-avatar { width: 34px; height: 34px; border-radius: 10px; background: linear-gradient(135deg, var(--forest), var(--moss)); display: flex; align-items: center; justify-content: center; font-size: 14px; color: white; font-weight: 700; font-family: 'Syne', sans-serif; flex-shrink: 0; }
  .feed-user { font-size: 13px; font-weight: 600; color: var(--jungle); }
  .feed-time { font-size: 11px; color: var(--muted); }
  .feed-content { font-size: 13px; color: var(--jungle); line-height: 1.5; margin-bottom: 10px; }
  .feed-price-tag { display: inline-flex; align-items: center; gap: 5px; background: var(--parchment); border-radius: 8px; padding: 4px 10px; font-family: 'Syne', sans-serif; font-weight: 700; font-size: 13px; color: var(--jungle); margin-bottom: 10px; }
  .feed-actions { display: flex; gap: 14px; }
  .feed-action-btn { display: flex; align-items: center; gap: 5px; font-size: 12px; color: var(--muted); cursor: pointer; border: none; background: none; font-family: 'Instrument Sans', sans-serif; font-weight: 600; }
  .tabs { display: flex; background: var(--parchment); border-radius: 12px; padding: 3px; margin-bottom: 16px; }
  .tab-btn { flex: 1; padding: 8px; border: none; border-radius: 10px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.2s; background: transparent; color: var(--muted); font-family: 'Instrument Sans', sans-serif; }
  .tab-btn.active { background: white; color: var(--jungle); box-shadow: 0 1px 4px rgba(0,0,0,0.1); }
  .page-header { padding: 20px 20px 0; }
  .page-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 22px; color: var(--jungle); }
  .page-sub { font-size: 13px; color: var(--muted); margin-top: 3px; }
  .index-bar { background: var(--jungle); padding: 10px 20px; display: flex; align-items: center; gap: 6px; overflow-x: auto; }
  .index-bar::-webkit-scrollbar { display: none; }
  .index-item { display: flex; align-items: center; gap: 8px; white-space: nowrap; padding-right: 14px; border-right: 1px solid rgba(255,255,255,0.1); }
  .index-item:last-child { border-right: none; }
  .index-name { font-size: 11px; color: rgba(255,255,255,0.5); }
  .index-val { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 12px; color: white; }
  .index-chg { font-size: 10px; font-weight: 700; }
  .up-chg { color: #ff6b6b; }
  .dn-chg { color: var(--mint); }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
`;

const countries = [
  { code: "ZW", name: "Zimbabwe", flag: "/images/flags/zimbabwe.svg" },
];

const categories = [
  { id: "grains", label: "Grains", icon: "/images/icons/grains.svg" },
  { id: "veg", label: "Veggies", icon: "/images/icons/vegetables.svg" },
  { id: "fruit", label: "Fruits", icon: "/images/icons/fruits.svg" },
  { id: "meat", label: "Meat", icon: "/images/icons/meat.svg" },
  { id: "dairy", label: "Dairy", icon: "/images/icons/dairy.svg" },
  { id: "fuel", label: "Fuel", icon: "/images/icons/fuel.svg" },
  { id: "cooking", label: "Cooking", icon: "/images/icons/cooking.svg" },
  { id: "other", label: "Other", icon: "/images/icons/other.svg" },
];

const priceItems = [
  { id: 1, name: "Maize Meal", image: "/images/products/maize-meal.svg", price: "USD 1.20", unit: "/2kg", change: +12, reports: 342, trend: "up", cat: "grains", country: "ZW", market: "Mbare Musika" },
  { id: 2, name: "Tomatoes", image: "/images/products/tomatoes.svg", price: "USD 0.80", unit: "/kg", change: -8, reports: 218, trend: "down", cat: "veg", country: "ZW", market: "Mbare Musika" },
  { id: 3, name: "Cooking Oil", image: "/images/products/cooking-oil.svg", price: "USD 2.50", unit: "/2L", change: +5, reports: 189, trend: "up", cat: "cooking", country: "ZW", market: "Westgate" },
  { id: 4, name: "Petrol", image: "/images/products/petrol.svg", price: "USD 1.45", unit: "/L", change: 0, reports: 567, trend: "stable", cat: "fuel", country: "ZW", market: "Harare CBD" },
  { id: 5, name: "Beef", image: "/images/products/beef.svg", price: "USD 8.50", unit: "/kg", change: +18, reports: 124, trend: "up", cat: "meat", country: "ZW", market: "Mbare Musika" },
  { id: 6, name: "Cabbage", image: "/images/products/cabbage.svg", price: "USD 1.20", unit: "/head", change: +3, reports: 156, trend: "up", cat: "veg", country: "ZW", market: "Mbare Musika" },
  { id: 7, name: "Eggs", image: "/images/products/eggs.svg", price: "USD 3.50", unit: "/tray", change: -6, reports: 201, trend: "down", cat: "dairy", country: "ZW", market: "Mbare Musika" },
  { id: 8, name: "Onions", image: "/images/products/eggs.svg", price: "USD 2.00", unit: "/kg", change: +10, reports: 89, trend: "up", cat: "veg", country: "ZW", market: "Kuwadzana" },
];

const maizeData = [
  { day: "Mon", price: 1.0 }, { day: "Tue", price: 1.05 }, { day: "Wed", price: 1.08 },
  { day: "Thu", price: 1.1 }, { day: "Fri", price: 1.15 }, { day: "Sat", price: 1.18 }, { day: "Sun", price: 1.2 },
];
const tomatoData = [
  { day: "Mon", price: 1.1 }, { day: "Tue", price: 1.0 }, { day: "Wed", price: 0.95 },
  { day: "Thu", price: 0.9 }, { day: "Fri", price: 0.88 }, { day: "Sat", price: 0.82 }, { day: "Sun", price: 0.8 },
];

const alerts = [
  { level: "high", title: "Maize Meal up 12% in Harare", desc: "Reported by 340+ users. Prices at Mbare Musika, Westgate & Borrowdale rising sharply.", time: "2 hours ago", emoji: "🌽" },
  { level: "medium", title: "Beef shortage in Harare", desc: "Supply disruption at Mbare Musika Market. Expect 15-20% price hike this week.", time: "5 hours ago", emoji: "🥩" },
  { level: "low", title: "Tomatoes cheapest in 3 weeks", desc: "Good harvest from Eastern Highlands. Best prices now at Mbare Musika.", time: "1 day ago", emoji: "🍅" },
  { level: "high", title: "Fuel prices up in Harare", desc: "Petrol at Joina City rose 18%. Other stations expected to follow.", time: "3 hours ago", emoji: "⛽" },
];

const vendors = [
  { id: 1, name: "MamaBetsie Produce", avatar: "/images/vendors/vendor1.svg", market: "Mbare Musika, Harare", rating: 4.9, reports: 1240, verified: true, items: "Vegetables, Grains" },
  { id: 2, name: "Tawanda Grains", avatar: "/images/vendors/vendor2.svg", market: "Kuwadzana Market, Harare", rating: 4.7, reports: 890, verified: true, items: "Grains, Cereals" },
  { id: 3, name: "Sister Sarah Stall", avatar: "/images/vendors/vendor3.svg", market: "Mbare Musika, Harare", rating: 4.8, reports: 634, verified: true, items: "Meat, Dairy" },
  { id: 4, name: "Chiedza Fresh Foods", avatar: "/images/vendors/vendor4.svg", market: "5th Avenue, Harare", rating: 4.6, reports: 412, verified: false, items: "Fruits, Vegetables" },
];

const feed = [
  { id: 1, user: "Tendai M.", avatar: "TM", time: "Just now", text: "Maize meal at Westgate Shop Rite just went up again! Same bag was $0.98 last week.", item: "Maize Meal", price: "USD 1.20", votes: 24, country: "ZW" },
  { id: 2, user: "Amara K.", avatar: "AK", time: "15 min ago", text: "Finally got good tomatoes at Mbare for a fair price. Stock up before weekend!", item: "Tomatoes", price: "USD 0.75/kg", votes: 18, country: "ZW" },
  { id: 3, user: "Chipo D.", avatar: "CD", time: "1 hr ago", text: "Petrol prices still stable at Joina City. Good time to fill up before weekend increase.", item: "Petrol", price: "USD 1.45/L", votes: 31, country: "ZW" },
  { id: 4, user: "Farai M.", avatar: "FM", time: "2 hrs ago", text: "Beef prices at Mbare Musika are crazy! Up 18% this week. Might switch to chicken for a while.", item: "Beef", price: "USD 8.50/kg", votes: 45, country: "ZW" },
];

const indexData = [
  { name: "ZW Market Index", val: "142.4", chg: "+2.1%", up: true },
];

export default function App() {
  const [tab, setTab] = useState("home");
  const [country, setCountry] = useState("ZW");
  const [reportCat, setReportCat] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [chartTab, setChartTab] = useState("maize");
  const [browseTab, setBrowseTab] = useState("all");
  const [votedIds, setVotedIds] = useState([]);

  const filteredItems = priceItems.filter(i => i.country === country);

  const handleSubmit = () => {
    setShowSuccess(true);
    setTimeout(() => { setShowSuccess(false); setTab("home"); }, 3000);
  };

  const handleVote = (id) => {
    setVotedIds(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
  };

  return (
    <>
      <style>{style}</style>
      <div className="app-shell">
        <div className="topbar">
          <div className="topbar-logo">Market<span>Pulse</span></div>
          <div className="topbar-right">
            <button className="icon-btn" onClick={() => setTab("alerts")}><Bell size={16} /><span className="notif-dot" /></button>
            <button className="icon-btn"><User size={16} /></button>
          </div>
        </div>

        <div className="index-bar">
          {indexData.map(i => (
            <div className="index-item" key={i.name}>
              <span className="index-name">{i.name}</span>
              <span className="index-val">{i.val}</span>
              <span className={`index-chg ${i.up ? "up-chg" : "dn-chg"}`}>{i.chg}</span>
            </div>
          ))}
        </div>

        <div className="scroll-area">
          {tab === "home" && (
            <>
              <div className="hero">
                <div className="hero-greeting">�🇼 Zimbabwe Market Data</div>
                <div className="hero-title">Know the Real Price<br /><span>Before You Pay</span></div>
                <div className="hero-stats">
                  <div className="hero-stat"><div className="hero-stat-val">48K+</div><div className="hero-stat-label">Reports Today</div></div>
                  <div className="hero-stat"><div className="hero-stat-val">12</div><div className="hero-stat-label">Markets</div></div>
                  <div className="hero-stat"><div className="hero-stat-val">340+</div><div className="hero-stat-label">Vendors</div></div>
                </div>
              </div>
              <div className="search-wrap">
                <div className="search-box">
                  <Search size={16} color="var(--muted)" />
                  <input placeholder="Search item, market, or city…" />
                  <Filter size={15} color="var(--muted)" />
                </div>
              </div>
              <div className="section" style={{ paddingTop: 16 }}>
                <div className="section-header">
                  <div className="section-title">📊 Today's Prices</div>
                  <button className="see-all" onClick={() => setTab("browse")}>See all <ChevronRight size={12} /></button>
                </div>
                <div className="price-grid">
                  {filteredItems.slice(0, 6).map(item => (
                    <div key={item.id} className="price-card" onClick={() => setTab("charts")}>
                      <img src={item.image} alt={item.name} className="price-card-image" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px' }} />
                      <div className="price-card-name">{item.name}</div>
                      <div className="price-card-price">{item.price}</div>
                      <div className="price-card-meta">
                        <span className={`price-badge ${item.trend === "up" ? "badge-up" : item.trend === "down" ? "badge-down" : "badge-stable"}`}>
                          {item.trend === "up" ? <ArrowUp size={9} /> : item.trend === "down" ? <ArrowDown size={9} /> : <Minus size={9} />}
                          {Math.abs(item.change)}%
                        </span>
                        <span className="reports-count">{item.reports} reports</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="section" style={{ paddingTop: 20 }}>
                <div className="section-header"><div className="section-title">🔥 Biggest Movers</div></div>
                <div className="trending-list">
                  {priceItems.filter(i => i.trend !== "stable").slice(0, 5).map((item, idx) => (
                    <div key={item.id} className="trending-item">
                      <div className="trending-rank">#{idx + 1}</div>
                      <img src={item.image} alt={item.name} style={{ width: '24px', height: '24px', objectFit: 'cover', borderRadius: '6px' }} />
                      <div className="trending-info">
                        <div className="trending-name">{item.name}</div>
                        <div className="trending-loc"><MapPin size={9} /> {item.market}</div>
                      </div>
                      <div className="trending-right">
                        <div className="trending-price">{item.price}</div>
                        <div className={`trending-change ${item.trend === "up" ? "change-up" : "change-down"}`}>{item.trend === "up" ? "▲" : "▼"} {Math.abs(item.change)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="section" style={{ paddingTop: 20 }}>
                <div className="section-header">
                  <div className="section-title">💬 Community Reports</div>
                </div>
                {feed.slice(0, 3).map(post => (
                  <div key={post.id} className="feed-item">
                    <div className="feed-header">
                      <div className="feed-avatar">{post.avatar}</div>
                      <div>
                        <div className="feed-user">{post.user}</div>
                        <div className="feed-time">{post.time}</div>
                      </div>
                    </div>
                    <div className="feed-content">{post.text}</div>
                    <div className="feed-price-tag">🏷️ {post.item} · {post.price}</div>
                    <div className="feed-actions">
                      <button className="feed-action-btn" onClick={() => handleVote(post.id)}>
                        <ThumbsUp size={13} color={votedIds.includes(post.id) ? "var(--leaf)" : undefined} />
                        {post.votes + (votedIds.includes(post.id) ? 1 : 0)} Helpful
                      </button>
                      <button className="feed-action-btn"><Share2 size={13} /> Share</button>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ height: 16 }} />
            </>
          )}

          {tab === "browse" && (
            <>
              <div className="page-header"><div className="page-title">Browse Prices</div><div className="page-sub">All markets, all countries</div></div>
              <div className="section" style={{ paddingTop: 16 }}>
                <div className="tabs">
                  {["all", "grains", "veg", "meat", "fruit", "fuel"].map(t => {
                    const category = categories.find(c => c.id === t);
                    return (
                      <button key={t} className={`tab-btn ${browseTab === t ? "active" : ""}`} onClick={() => setBrowseTab(t)}>
                        {t === "all" ? "All" : (
                          <>
                            <img src={category?.icon} alt={category?.label} style={{ width: '14px', height: '14px', marginRight: '4px', verticalAlign: 'middle' }} />
                            {category?.label}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="trending-list">
                  {priceItems.filter(i => browseTab === "all" || i.cat === browseTab).map(item => (
                    <div key={item.id} className="trending-item">
                      <img src={item.image} alt={item.name} style={{ width: '24px', height: '24px', objectFit: 'cover', borderRadius: '6px' }} />
                      <div className="trending-info">
                        <div className="trending-name">{item.name}</div>
                        <div className="trending-loc"><MapPin size={9} /> {item.market}</div>
                      </div>
                      <div className="trending-right">
                        <div className="trending-price">{item.price}</div>
                        <div className={`trending-change ${item.trend === "up" ? "change-up" : item.trend === "down" ? "change-down" : ""}`}>
                          {item.trend !== "stable" ? (item.trend === "up" ? "▲" : "▼") + " " + Math.abs(item.change) + "%" : "Stable"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "charts" && (
            <>
              <div className="page-header"><div className="page-title">Price Trends</div><div className="page-sub">7-day history across markets</div></div>
              <div className="section" style={{ paddingTop: 16 }}>
                <div className="tabs">
                  <button className={`tab-btn ${chartTab === "maize" ? "active" : ""}`} onClick={() => setChartTab("maize")}>🌽 Maize</button>
                  <button className={`tab-btn ${chartTab === "tomato" ? "active" : ""}`} onClick={() => setChartTab("tomato")}>🍅 Tomatoes</button>
                  <button className={`tab-btn ${chartTab === "oil" ? "active" : ""}`} onClick={() => setChartTab("oil")}>🫙 Oil</button>
                </div>
                <div className="chart-card">
                  <div className="chart-header">
                    <div>
                      <div className="chart-item-name">{chartTab === "maize" ? "🌽 Maize Meal (2kg)" : chartTab === "tomato" ? "🍅 Tomatoes (1kg)" : "🫙 Cooking Oil (2L)"}</div>
                      <div className="chart-location"><MapPin size={10} /> Mbare Musika, Harare</div>
                    </div>
                    <div>
                      <div className="chart-price">{chartTab === "maize" ? "USD 1.20" : chartTab === "tomato" ? "USD 0.80" : "USD 2.50"}</div>
                      <div className={`chart-change ${chartTab === "tomato" ? "change-down" : "change-up"}`}>{chartTab === "tomato" ? "▼ 8% this week" : "▲ 12% this week"}</div>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={160}>
                    <AreaChart data={chartTab === "tomato" ? tomatoData : maizeData}>
                      <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={chartTab === "tomato" ? "#40916c" : "#e76f1b"} stopOpacity={0.2} />
                          <stop offset="95%" stopColor={chartTab === "tomato" ? "#40916c" : "#e76f1b"} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                      <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#8a9e93" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "#8a9e93" }} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
                      <Tooltip contentStyle={{ background: "#0d2b1a", border: "none", borderRadius: 10, color: "white", fontSize: 12 }} formatter={(v) => [`USD ${v}`, "Price"]} />
                      <Area type="monotone" dataKey="price" stroke={chartTab === "tomato" ? "#40916c" : "#e76f1b"} strokeWidth={2.5} fill="url(#colorPrice)" dot={{ r: 3, fill: chartTab === "tomato" ? "#40916c" : "#e76f1b" }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ background: "white", borderRadius: 16, padding: 16, border: "1px solid var(--border)" }}>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 12 }}>📈 AI Price Insight</div>
                  <div style={{ fontSize: 13, color: "var(--jungle)", lineHeight: 1.6 }}>
                    {chartTab === "maize" ? "Maize meal prices have risen 12% in 7 days. Based on seasonal patterns, prices are likely to stabilize in 10-14 days. Consider buying in bulk now." : chartTab === "tomato" ? "Tomato prices dropped 8% this week following good rains. Supply will remain high for 2-3 more weeks. Good time to buy and preserve." : "Cooking oil prices remain elevated at +5% above last month. Price relief expected when new shipments arrive next week."}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === "alerts" && (
            <>
              <div className="page-header"><div className="page-title">Price Alerts</div><div className="page-sub">Real-time spike notifications</div></div>
              <div className="section" style={{ paddingTop: 16 }}>
                <div style={{ background: "var(--jungle)", borderRadius: 16, padding: 16, marginBottom: 16, display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ fontSize: 32 }}>🔔</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: "white", fontSize: 14 }}>Set Your Watchlist</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", marginTop: 3 }}>Get notified when prices change</div>
                  </div>
                  <button style={{ background: "var(--amber)", color: "var(--jungle)", border: "none", borderRadius: 10, padding: "8px 14px", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>Setup</button>
                </div>
                {alerts.map((a, i) => (
                  <div key={i} className={`alert-card alert-${a.level}`}>
                    <div className="alert-icon">
                      {a.level === "high" ? <AlertTriangle size={17} /> : a.level === "medium" ? <TrendingUp size={17} /> : <TrendingDown size={17} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="alert-title">{a.emoji} {a.title}</div>
                      <div className="alert-desc">{a.desc}</div>
                      <div className="alert-time"><Clock size={10} style={{ display: "inline", marginRight: 3 }} />{a.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "vendors" && (
            <>
              <div className="page-header"><div className="page-title">Vendor Profiles</div><div className="page-sub">Trusted sellers across Africa</div></div>
              <div className="section" style={{ paddingTop: 16 }}>
                {vendors.map(v => (
                  <div key={v.id} className="vendor-card">
                    <img src={v.avatar} alt={v.name} className="vendor-avatar" style={{ width: '52px', height: '52px', borderRadius: '14px', objectFit: 'cover' }} />
                    <div style={{ flex: 1 }}>
                      <div className="vendor-name">{v.name}</div>
                      <div className="vendor-meta"><MapPin size={10} style={{ display: "inline", marginRight: 3 }} />{v.market}</div>
                      {v.verified && <div className="vendor-verified"><Check size={9} /> Verified</div>}
                      <div className="vendor-stats">
                        <div className="vendor-stat"><span>{v.reports}</span> reports</div>
                        <div className="vendor-stat"><span>{v.items}</span></div>
                      </div>
                    </div>
                    <div className="vendor-rating">
                      <div className="rating-val">{v.rating}</div>
                      <div className="stars">★★★★★</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "report" && (
            <div className="report-form">
              <div className="form-title">Report a Price 📍</div>
              <div className="form-subtitle">Your report helps thousands of buyers across Africa make smarter decisions.</div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <div className="category-grid">
                  {categories.map(c => (
                    <button key={c.id} className={`cat-btn ${reportCat === c.id ? "selected" : ""}`} onClick={() => setReportCat(c.id)}>
                      <img src={c.icon} alt={c.label} className="cat-icon" style={{ width: '22px', height: '22px' }} />
                      <span className="cat-label">{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group"><label className="form-label">Item Name</label><input className="form-input" placeholder="e.g. Maize Meal 2kg, Petrol..." /></div>
              <div className="form-group"><label className="form-label">Price Paid</label><input className="form-input" placeholder="e.g. USD 1.20 or ZWL 850" /></div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <select className="form-input">
                  {countries.filter(c => c.code !== "ALL").map(c => <option key={c.code}><img src={c.flag} alt={c.name} style={{ width: '16px', height: '12px', marginRight: '4px' }} /> {c.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label className="form-label">Market / Store</label><input className="form-input" placeholder="e.g. Mbare Musika, Westgate..." /></div>
              <div className="form-group"><label className="form-label">Notes (optional)</label><input className="form-input" placeholder="e.g. Price increased from last week..." /></div>
              <button className="submit-btn" onClick={handleSubmit}><Check size={16} /> Submit Price Report</button>
            </div>
          )}
        </div>

        <div className="bottom-nav">
          <button className={`nav-item ${tab === "home" ? "active" : ""}`} onClick={() => setTab("home")}><Home size={19} /><span>Home</span></button>
          <button className={`nav-item ${tab === "browse" || tab === "charts" ? "active" : ""}`} onClick={() => setTab("browse")}><BarChart2 size={19} /><span>Prices</span></button>
          <button className="nav-item center-btn" onClick={() => setTab("report")}><div className="fab"><Plus size={22} /></div></button>
          <button className={`nav-item ${tab === "alerts" ? "active" : ""}`} onClick={() => setTab("alerts")}><Bell size={19} /><span>Alerts</span></button>
          <button className={`nav-item ${tab === "vendors" ? "active" : ""}`} onClick={() => setTab("vendors")}><Store size={19} /><span>Vendors</span></button>
        </div>

        {showSuccess && (
          <div className="success-overlay">
            <div className="success-card">
              <div className="success-icon"><Check size={32} color="white" /></div>
              <div className="success-title">Price Reported! 🎉</div>
              <div className="success-desc">Your report is now live and helping buyers across Africa.</div>
              <div className="success-points">+10 Community Points 🏆</div>
              <button className="success-btn" onClick={() => setShowSuccess(false)}>Back to Home</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}