# Typooo 🎯

> **The most immersive typing test ever built.**

7 game modes · Real-time analytics · Stunning visual themes · Page-mode analysis

---

## 🚀 Deploy in 2 Minutes (Vercel — Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/typooo)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import repo
3. Add environment variable:
   ```
   NEXT_PUBLIC_APP_URL = https://your-domain.vercel.app
   ```
4. Click **Deploy** — done ✅

---

## 🌐 Other Deployment Options

### Netlify
```bash
npm run build
# Upload the `.next` folder via Netlify dashboard
# Or use netlify.toml with `next-on-netlify`
```

### Self-hosted (Node.js VPS)
```bash
npm run build
npm run start          # starts on port 3000
# Point nginx/caddy reverse proxy to port 3000
```

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 🛠 Local Development

```bash
npm install
cp .env.example .env.local   # edit APP_URL if needed
npm run dev                  # http://localhost:3000
```

## 🔧 Environment Variables

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Your public domain (no trailing slash) | `https://typooo.vercel.app` |

---

## ✨ Features

| Mode | Description |
|---|---|
| 🧘 Zen | No timer — pure flow state |
| ⏱ Classic | Beat the clock |
| ❤️ Survival | Mistakes drain your health |
| ⚡ Speed Run | Race to finish N words |
| 📖 Story | Progress through narrative levels |
| 💻 Code | Type real JS, Python, HTML, CSS |
| 📄 Page | 1–3 pages with full performance analysis |

- **7 visual backgrounds** — Space, Cyber, Rain, Ocean, Neon, Forest, Galaxy
- **Ambient soundscapes** — Rain, Café, Lo-fi
- **Mechanical key sounds** with synthesis engine
- **Live WPM sparkline** during typing
- **PageAnalysisScreen** — grade badge, per-page bars, WPM chart, consistency ring, personalized tips

---

## 🏗 Tech Stack

- **Next.js 16** (App Router, Turbopack)
- **React 19** + TypeScript
- **Tailwind CSS v4**
- **Framer Motion**
- **Web Audio API** (synthesized sounds, no asset files)
