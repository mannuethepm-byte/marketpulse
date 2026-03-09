# Vercel Deployment Guide for MarketPulse

## 🚀 **Deployment Architecture**

### **Frontend (Vercel)**
- React app deployed to Vercel
- Automatic HTTPS and CDN
- Custom domain support
- Environment variables management

### **Backend Options**
1. **Vercel Serverless Functions** (Recommended for simplicity)
2. **Heroku** (Easy backend deployment)
3. **Railway** (Modern alternative to Heroku)
4. **DigitalOcean** (Full control)

## 📋 **Step 1: Prepare for Deployment**

### **Update Environment Variables**
Create `.env.production.local`:
```bash
VITE_API_URL=https://your-backend-url.com/api
VITE_APP_NAME=MarketPulse
```

### **Test Build Locally**
```bash
npm run build
npm run preview
```

## 🌐 **Step 2: Deploy Frontend to Vercel**

### **Option A: GitHub Integration (Recommended)**
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Configure settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
6. Add environment variables:
   - `VITE_API_URL`: Your backend URL
7. Click "Deploy"

### **Option B: Vercel CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

## 🔧 **Step 3: Backend Deployment Options**

### **Option 1: Vercel Serverless Functions**
Create `api/` folder structure in your project:

```bash
mkdir api
# Move server files to api folder
cp -r/server/* api/
```

Update `vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": { "distDir": "dist" }
    },
    {
      "src": "api/**/*.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "/api/$1" },
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

### **Option 2: Heroku Deployment**
```bash
# Install Heroku CLI
# Create Procfile for server
echo "web: npm start" > server/Procfile

# Deploy
cd server
heroku create your-marketpulse-api
git subtree push --prefix server heroku main
```

### **Option 3: Railway Deployment**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

## 🗄️ **Step 4: Database Setup**

### **MongoDB Atlas (Recommended)**
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create free cluster
3. Get connection string
4. Add to environment variables:
   - `MONGODB_URI`: `mongodb+srv://user:pass@cluster.mongodb.net/marketpulse`

### **Environment Variables for Backend**
```bash
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/marketpulse
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret-key
PORT=5000
CLIENT_URL=https://your-vercel-app.vercel.app
```

## 🔐 **Step 5: Security Configuration**

### **CORS Setup**
Update server to allow your Vercel domain:
```javascript
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://your-app.vercel.app'
  ],
  credentials: true
}));
```

### **Rate Limiting**
Ensure rate limiting is configured for production.

## 📱 **Step 6: Mobile Optimization**

### **PWA Configuration**
Add to `public/manifest.json`:
```json
{
  "name": "MarketPulse",
  "short_name": "MarketPulse",
  "description": "Zimbabwe market price tracking",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0d2b1a",
  "theme_color": "#40916c"
}
```

## 🎯 **Step 7: Custom Domain (Optional)**

### **Vercel Custom Domain**
1. Go to Vercel dashboard
2. Project settings → Domains
3. Add your custom domain
4. Update DNS records

### **Environment Update**
Update `VITE_API_URL` to use custom domain.

## 📊 **Step 8: Monitoring and Analytics**

### **Vercel Analytics**
Enable in Vercel dashboard for:
- Page views
- Web Vitals
- Performance metrics

### **Error Tracking**
Consider adding Sentry or similar service.

## 🔄 **Step 9: CI/CD Pipeline**

### **Automatic Deployments**
Set up GitHub → Vercel integration for:
- Automatic deploys on push to main
- Preview deployments for PRs
- Rollback capabilities

## 🧪 **Step 10: Testing Production**

### **Checklist**
- [ ] Frontend loads correctly
- [ ] API endpoints work
- [ ] Authentication functions
- [ ] Real-time features work
- [ ] Mobile responsive
- [ ] Error handling works
- [ ] Environment variables secure

## 📝 **Troubleshooting**

### **Common Issues**
1. **API not accessible**: Check CORS and backend URL
2. **Environment variables**: Ensure they're set in Vercel
3. **Build errors**: Check logs and dependencies
4. **Database connection**: Verify MongoDB URI

### **Debug Commands**
```bash
# Check build
vercel logs

# Check environment
vercel env ls

# Redeploy
vercel --prod
```

## 🚀 **Production URLs**

After deployment:
- **Frontend**: `https://marketpulse.vercel.app`
- **API**: `https://your-backend-url.com/api`
- **Health check**: `https://your-backend-url.com/api/health`

## 📈 **Performance Optimization**

### **Vercel Optimizations**
- Automatic image optimization
- Edge caching
- CDN distribution
- Gzip compression

### **Frontend Optimizations**
- Code splitting
- Lazy loading
- Image optimization
- Bundle analysis

## 🎉 **Post-Deployment**

1. **Test all features** thoroughly
2. **Monitor performance** metrics
3. **Set up alerts** for errors
4. **Plan scaling** for growth
5. **Backup strategy** for data

Your MarketPulse app is now live and accessible to Zimbabwe users!
