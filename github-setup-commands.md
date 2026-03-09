# GitHub Setup Commands for MarketPulse

## Step 1: Create GitHub Repository
1. Go to https://github.com and sign in
2. Click "+" in top right → "New repository"
3. Repository name: marketpulse
4. Description: 🇿🇼 Zimbabwe-focused real-time market price tracking platform
5. Leave all other options unchecked (no README, no .gitignore, no license)
6. Click "Create repository"

## Step 2: Run These Commands in PowerShell

Replace "Tinotenda" with your actual GitHub username if it's different:

```bash
# Add GitHub as remote origin
git remote add origin https://github.com/Tinotenda/marketpulse.git

# Push to GitHub (first time)
git push -u origin master

# For future pushes, just use:
# git push
```

## Step 3: Environment Setup (After GitHub push)

```bash
# Create environment files
copy .env.example .env
cd server
copy .env.example .env
cd ..

# Edit the .env files with your actual settings
# Frontend .env:
# VITE_API_URL=http://localhost:5000/api

# Backend server/.env:
# MONGODB_URI=mongodb://localhost:27017/marketpulse
# JWT_SECRET=your-super-secret-jwt-key-change-this
```

## Step 4: Test the Application

```bash
# Terminal 1 - Start Backend
cd server
npm run dev

# Terminal 2 - Start Frontend  
npm run dev
```

## Troubleshooting

If you get authentication error:
```bash
# Configure Git credentials
git config --global user.name "Tinotenda"
git config --global user.email "nyashadzashetinotendandiripo@gmail.com"

# Or use GitHub CLI if installed:
gh auth login
```

If push fails:
```bash
# Check remote
git remote -v

# If wrong, remove and re-add
git remote remove origin
git remote add origin https://github.com/Tinotenda/marketpulse.git
```
