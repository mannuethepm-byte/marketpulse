# How to Push to GitHub with Personal Access Token

## Step 1: Get Your Personal Access Token

1. Go to GitHub.com
2. Click your profile picture → Settings
3. Scroll down → Developer settings → Personal access tokens → Tokens (classic)
4. Click "Generate new token (classic)"
5. Name: "MarketPulse Dev"
6. Select scopes: ✅ repo (full control of private repositories)
7. Click "Generate token"
8. **Copy the token** (it starts with "ghp_")

## Step 2: Update the Remote URL

Replace YOUR_TOKEN in this command with your actual token:

```bash
git remote set-url origin https://Tinotenda:YOUR_TOKEN@github.com/Tinotenda/marketpulse.git
```

Example (replace with your actual token):
```bash
git remote set-url origin https://Tinotenda:ghp_1234567890abcdef@github.com/Tinotenda/marketpulse.git
```

## Step 3: Push to GitHub

```bash
git push -u origin master
```

## Step 4: Remove Token from URL (Security)

After pushing, remove the token from the URL for security:

```bash
git remote set-url origin https://github.com/Tinotenda/marketpulse.git
```

## Alternative: Use GitHub CLI (Recommended)

If you prefer, install GitHub CLI and run:
```bash
gh auth login
git push -u origin master
```

## Notes
- Keep your token secret and secure
- Tokens expire, you may need to create a new one later
- Never share your token or commit it to your repository
