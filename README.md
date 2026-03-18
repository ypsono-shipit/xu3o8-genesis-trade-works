# xU3O8 TERMINAL

A real-time, 3D-powered Uranium Trading Terminal built with React, Three.js, and Tailwind CSS.

## Features
- **Interactive 3D Centerpiece**: A glowing, spinning uranium ore model built with React Three Fiber.
- **Live Price Tracking**: Fetches real-time data for the xU3O8 token from CoinGecko.
- **Candlestick Chart**: Custom candlestick chart implementation using Recharts.
- **Live News Feed**: Displays the latest news related to uranium and nuclear energy.
- **Global Intel Dashboard**: Tracks global nuclear reactors, uranium mines, and regulations.
- **Geiger Counter Audio**: Synthesized Geiger counter clicks that react to the terminal's state.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

## Configuration

### API Keys
By default, the terminal uses mock data for the news feed and IAEA reactor data. To use real data, create a `.env` file in the root directory and add the following keys:

1. **NewsAPI**: Get a free API key from [NewsAPI.org](https://newsapi.org/).
   ```env
   VITE_NEWS_API_KEY=your_news_api_key_here
   ```

2. **IAEA Open Data Platform**: Register for free at [data.iaea.org](https://data.iaea.org) to unlock API access for global reactor statistics.
   ```env
   VITE_IAEA_API_KEY=your_iaea_api_key_here
   ```

### Customizing the 3D Model
The 3D uranium ore is procedurally generated using an IcosahedronGeometry with displaced vertices. You can modify its appearance, color, and particle effects in `src/components/Centerpiece.tsx`.

## Tech Stack
- React 19
- Vite
- Tailwind CSS v4
- Three.js & React Three Fiber
- Recharts
- Lucide React
