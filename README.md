# MarketPulse 🌍

A real-time price tracking platform for African markets, helping consumers and businesses make informed decisions about market prices across the continent.

## 🚀 Features

### Frontend
- **Real-time Price Tracking** - Live price updates from markets across Africa
- **Interactive Charts** - Visualize price trends and patterns
- **Market Intelligence** - AI-powered price predictions and insights
- **User Profiles** - Reputation system for trusted price reporters
- **Mobile-First Design** - Optimized for mobile devices
- **Offline Support** - Access cached data when offline

### Backend
- **RESTful API** - Comprehensive API for all features
- **Real-time Updates** - WebSocket integration for live data
- **Authentication** - Secure JWT-based authentication
- **Data Analytics** - Advanced analytics and reporting
- **Geolocation Services** - Location-based price tracking
- **File Upload** - Support for price verification images

## 🛠 Tech Stack

### Frontend
- **React 19** - Modern React with latest features
- **Vite** - Fast development and build tool
- **Zustand** - Lightweight state management
- **Recharts** - Interactive data visualization
- **Tailwind CSS** - Utility-first CSS framework

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database with Mongoose ODM
- **Socket.io** - Real-time bidirectional communication
- **JWT** - Secure authentication
- **Multer** - File upload handling

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- MongoDB 5.0+
- npm or yarn

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd marketpulse
```

2. **Install frontend dependencies**
```bash
npm install
```

3. **Install backend dependencies**
```bash
cd server
npm install
```

4. **Environment Configuration**

**Frontend (.env)**
```bash
cp .env.example .env
# Edit .env with your configuration
VITE_API_URL=http://localhost:5000/api
```

**Backend (server/.env)**
```bash
cd server
cp .env.example .env
# Edit .env with your configuration
MONGODB_URI=mongodb://localhost:27017/marketpulse
JWT_SECRET=your-super-secret-jwt-key
```

5. **Start the development servers**

**Terminal 1 - Backend**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend**
```bash
npm run dev
```

6. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## 🏗 Project Structure

```
marketpulse/
├── public/                 # Static assets
│   └── images/            # Product, vendor, flag images
├── src/
│   ├── components/        # React components
│   ├── services/          # API services
│   ├── store/            # State management
│   └── utils/            # Utility functions
├── server/
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Express middleware
│   └── controllers/      # Route controllers
└── docs/                # Documentation
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token

### Prices
- `GET /api/prices` - Get prices with filtering
- `POST /api/prices` - Submit new price
- `GET /api/prices/nearby` - Get nearby prices
- `POST /api/prices/:id/vote` - Vote on price accuracy

### Markets
- `GET /api/markets` - Get markets list
- `GET /api/markets/nearby` - Get nearby markets
- `GET /api/markets/:id` - Get market details

### Vendors
- `GET /api/vendors` - Get vendors list
- `PUT /api/vendors/profile` - Update vendor profile
- `POST /api/vendors/:id/rate` - Rate a vendor

### Analytics
- `GET /api/analytics/trends` - Get price trends
- `GET /api/analytics/insights` - Get market insights

## 🔧 Development

### Adding New Features

1. **Frontend Components**
   - Create components in `src/components/`
   - Use Zustand for state management
   - Follow the existing API service pattern

2. **Backend Features**
   - Add models in `server/models/`
   - Create routes in `server/routes/`
   - Add middleware as needed

3. **Database Migrations**
   - MongoDB schema changes are handled by Mongoose
   - No separate migration system needed

### Code Style

- Use ESLint configuration
- Follow React best practices
- Use semantic HTML5
- Implement proper error handling
- Write meaningful commit messages

## 🚀 Deployment

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy dist/ folder
```

### Backend (Heroku/DigitalOcean)
```bash
cd server
npm start
# Set NODE_ENV=production
```

### Environment Variables
Ensure all required environment variables are set in production:
- Database connection string
- JWT secrets
- API URLs
- Email configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the API endpoints

## 🔮 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced ML predictions
- [ ] Multi-language support
- [ ] Payment integration
- [ ] Vendor dashboard
- [ ] API rate limiting
- [ ] Caching optimization
- [ ] Real-time notifications
