# Colekt

> 🏠 The Home for Collectors. Scan, collect, trade, buy & sell.

![Colekt](https://via.placeholder.com/1200x400/0A0A0F/8B5CF6?text=Colekt+-+The+Complete+Collector+Ecosystem)

Colekt unifies the fragmented collector experience into a single, premium platform. No more using 5 different apps to track your collection, check prices, trade, and buy/sell.

## Features

- 📸 **AI Scan** — Instantly identify cards, sets, rarities, and condition using AI.
- 📚 **Collection Dashboard** — Track your portfolio value like a stock app.
- 📋 **Want List** — Keep track of missing pieces; get notified when they surface.
- 🤝 **Smart Matching** — We find users who have what you want, and want what you have.
- 🛒 **Marketplace** — Buy and sell directly with other collectors.
- 📊 **Real-time Prices** — Aggregated pricing data with historical charts.
- 🏅 **AI Certification** — AI-powered condition grading for trusted trades.

## Supported Collectibles

- ⚡ Pokémon
- 🔮 Magic: The Gathering
- 🏴‍☠️ One Piece
- ⚽ Panini
- ✨ Lorcana
- 🃏 Yu-Gi-Oh!
- 🎭 Funko Pop!
- 🧱 LEGO

## Tech Stack

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![React Native](https://img.shields.io/badge/React_Native-Expo-61DAFB?style=for-the-badge&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript)

## Project Structure (Monorepo)

```
apps/
  web/       # Next.js web application
  mobile/    # React Native (Expo) mobile app
packages/
  shared/    # Shared types, utils, and constants
  ui/        # Shared component library
  config-*/  # Shared configurations
supabase/    # Database migrations and edge functions
```

## Getting Started

1. Clone the repository
2. Install dependencies: `pnpm install`
3. Set up environment variables: `cp .env.example .env.local`
4. Start the development server: `pnpm dev`

## License

MIT License © 2026 Colekt
