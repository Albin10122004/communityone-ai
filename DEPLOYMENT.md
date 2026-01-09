# 🚀 Deployment Guide - CommunityOne AI

## Deployment Options

### 1. Vercel (Recommended) ⭐

**Why Vercel?**
- Zero configuration for Vite apps
- Automatic HTTPS
- Global CDN
- Free tier available
- Instant deployments

**Steps:**

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Production deployment
vercel --prod
```

**Or use Vercel Dashboard:**
1. Go to [vercel.com](https://vercel.com)
2. Import your Git repository
3. Vercel auto-detects Vite
4. Click "Deploy"
5. Done! 🎉

**Environment Variables:**
- Not needed for current version
- For future API integration, add in Vercel dashboard

---

### 2. Netlify 🌐

**Steps:**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Build the app
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

**Or use Netlify Dashboard:**
1. Go to [netlify.com](https://netlify.com)
2. Drag & drop the `dist` folder
3. Or connect Git repository
4. Build command: `npm run build`
5. Publish directory: `dist`

**Netlify Configuration (`netlify.toml`):**
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

### 3. GitHub Pages 📦

**Steps:**

1. **Install gh-pages:**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Update `vite.config.js`:**
   ```javascript
   import { defineConfig } from 'vite'
   import react from '@vitejs/plugin-react'

   export default defineConfig({
     plugins: [react()],
     base: '/repository-name/' // Replace with your repo name
   })
   ```

3. **Add scripts to `package.json`:**
   ```json
   {
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```

4. **Deploy:**
   ```bash
   npm run deploy
   ```

5. **Enable GitHub Pages:**
   - Go to repository Settings
   - Pages section
   - Source: `gh-pages` branch
   - Save

**Access:** `https://username.github.io/repository-name/`

---

### 4. Firebase Hosting 🔥

**Steps:**

1. **Install Firebase CLI:**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login:**
   ```bash
   firebase login
   ```

3. **Initialize:**
   ```bash
   firebase init hosting
   ```
   - Select or create project
   - Public directory: `dist`
   - Single-page app: `Yes`
   - Automatic builds: `No`

4. **Build:**
   ```bash
   npm run build
   ```

5. **Deploy:**
   ```bash
   firebase deploy
   ```

**Firebase Configuration (`firebase.json`):**
```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

---

### 5. AWS S3 + CloudFront ☁️

**Steps:**

1. **Build the app:**
   ```bash
   npm run build
   ```

2. **Create S3 Bucket:**
   - Name: `communityone-ai`
   - Public access: Enabled
   - Static website hosting: Enabled

3. **Upload files:**
   ```bash
   aws s3 sync dist/ s3://communityone-ai --delete
   ```

4. **Create CloudFront Distribution:**
   - Origin: S3 bucket
   - Default root object: `index.html`
   - Error pages: 404 → `/index.html` (200)

5. **Update DNS:**
   - Point domain to CloudFront URL

---

### 6. Docker Container 🐳

**Dockerfile:**
```dockerfile
# Build stage
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf:**
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Caching
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Build & Run:**
```bash
# Build image
docker build -t communityone-ai .

# Run container
docker run -p 8080:80 communityone-ai

# Access at http://localhost:8080
```

---

### 7. Heroku 💜

**Steps:**

1. **Create `package.json` scripts:**
   ```json
   {
     "scripts": {
       "start": "vite preview --port $PORT",
       "heroku-postbuild": "npm run build"
     }
   }
   ```

2. **Create Heroku app:**
   ```bash
   heroku create communityone-ai
   ```

3. **Deploy:**
   ```bash
   git push heroku main
   ```

**Note:** Heroku requires a `start` script that serves the built files.

---

## Pre-Deployment Checklist ✅

### Build Optimization

1. **Update `package.json`:**
   ```json
   {
     "scripts": {
       "build": "vite build",
       "preview": "vite preview"
     }
   }
   ```

2. **Test production build locally:**
   ```bash
   npm run build
   npm run preview
   ```

3. **Check build size:**
   ```bash
   npm run build
   # Look for dist/ folder size
   ```

### Performance Optimization

1. **Enable compression in server:**
   - Gzip/Brotli compression
   - Already handled by Vite build

2. **Image optimization:**
   - Use WebP format
   - Lazy load images
   - Optimize SVGs

3. **Code splitting:**
   - Vite automatically code splits
   - Check `dist/assets/` for chunks

### Security

1. **HTTPS:**
   - All modern platforms provide free SSL
   - Vercel/Netlify: Automatic
   - Others: Use Let's Encrypt

2. **Headers:**
   - CSP (Content Security Policy)
   - X-Frame-Options
   - X-Content-Type-Options

3. **Environment Variables:**
   - Never commit API keys
   - Use platform-specific env vars

---

## Custom Domain Setup

### Vercel
1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records as shown
4. Wait for SSL provisioning

### Netlify
1. Domain settings → Add custom domain
2. Update nameservers or DNS records
3. SSL auto-configured

### CloudFlare (Recommended for any platform)
1. Add site to CloudFlare
2. Update nameservers
3. Free SSL + CDN + DDoS protection
4. Faster global delivery

---

## Environment-Specific Configurations

### Development
```javascript
// vite.config.js
export default defineConfig({
  // Dev-specific settings
  server: {
    port: 5173,
    open: true
  }
})
```

### Production
```javascript
// vite.config.js
export default defineConfig({
  build: {
    outDir: 'dist',
    sourcemap: false, // Disable for production
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom']
        }
      }
    }
  }
})
```

---

## Monitoring & Analytics

### Add Analytics (Optional)

**Google Analytics:**
```javascript
// Add to index.html
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

**Simple Analytics (Privacy-friendly):**
```html
<script async defer src="https://scripts.simpleanalyticscdn.com/latest.js"></script>
```

---

## Continuous Deployment (CI/CD)

### GitHub Actions

**`.github/workflows/deploy.yml`:**
```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

---

## Troubleshooting

### Build Errors

**"Module not found"**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**"Out of memory"**
```bash
# Increase Node memory
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

### Runtime Errors

**404 on refresh**
- Configure server for SPA routing
- See platform-specific routing config above

**Assets not loading**
- Check `base` in `vite.config.js`
- Ensure correct absolute paths

---

## Performance Benchmarks

**Target Metrics:**
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3.5s
- Lighthouse Score: > 90

**Test with:**
```bash
npm run build
npm run preview
# Then run Lighthouse in Chrome DevTools
```

---

## Scaling Considerations

### For 10,000+ users:

1. **CDN:** Use CloudFlare or similar
2. **Database:** Add backend (Firebase, Supabase)
3. **Caching:** Implement service workers
4. **Load Balancing:** Multiple server instances
5. **Monitoring:** Sentry, LogRocket for errors

### Backend Integration (Future):

```javascript
// Example API structure
const API_BASE = import.meta.env.VITE_API_BASE;

async function fetchData(endpoint) {
  const response = await fetch(`${API_BASE}/${endpoint}`);
  return response.json();
}
```

---

## Cost Estimates

### Free Tier (0-10K users):
- **Vercel**: Free (Hobby)
- **Netlify**: Free (100GB bandwidth)
- **Firebase**: Free (10GB hosting)
- **GitHub Pages**: Free (1GB storage)

### Paid Tier (10K+ users):
- **Vercel Pro**: $20/month
- **Netlify Pro**: $19/month
- **Firebase**: Pay as you go
- **AWS**: ~$5-50/month (depends on traffic)

---

## Post-Deployment

1. **Test all features** on production URL
2. **Check mobile** responsiveness
3. **Test dark mode** functionality
4. **Verify** all modules load correctly
5. **Share** with community! 🎉

---

## Support & Maintenance

### Regular Updates
- Update dependencies: `npm update`
- Security patches: `npm audit fix`
- Feature additions: Regular deployments

### Backup Strategy
- Git repository (auto-backup)
- Database exports (when implemented)
- User data (GDPR compliance)

---

## Quick Deploy Commands

```bash
# Local build & preview
npm run build && npm run preview

# Deploy to Vercel
vercel --prod

# Deploy to Netlify
netlify deploy --prod --dir=dist

# Deploy to Firebase
npm run build && firebase deploy

# Docker deploy
docker build -t communityone-ai . && docker run -p 8080:80 communityone-ai
```

---

**Ready to Deploy? Let's Make CommunityOne AI Live! 🚀**

For issues or questions, check the main README.md or create an issue on GitHub.
