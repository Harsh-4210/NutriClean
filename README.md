# NutriSense AI 🥗

NutriSense is an advanced, AI-powered Food & Health web application designed to track nutrition, analyze meals via photos or text, and provide personalized dietary recommendations. Built entirely in under 3 hours for the AMD Workshop Hackathon.

## ✨ Key Features

- **📸 Multimodal Food Analyzer**: Upload photos or describe meals using text/voice. Powered by Google Gemini 2.0 Flash.
- **🇮🇳 Indian Food Intelligence**: Local dataset of 80+ Indian dishes for instant, zero-latency recognition and offline fallback.
- **💬 AI Nutritionist Chat**: Real-time chat with conversational context to answer diet and health queries.
- **📊 Health Dashboard**: Dynamic Google Charts showing your daily macros, calorie trends, and overall Health Score.
- **🗺️ Restaurant Finder**: Discover healthy eating spots near you powered by Google Maps Places API.
- **🌍 Multi-language Support**: Fully translated into English, Hindi, and Marathi.
- **🔒 Secure & Accessible**: WCAG AA compliant, Content Security Policy, rate limiting, and zero third-party UI libraries.

## 🛠️ Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+), CSS3 Variables (No UI libraries for max performance / <1MB repo size)
- **Build Tool**: Vite
- **Backend / Deployment**: Node.js & Express (Dockerized for Google Cloud Run)
- **AI Services**: Google Generative AI (Gemini)
- **Database & Auth**: Firebase Firestore & Google OAuth
- **Maps / Charts**: Google Maps API, Google Charts

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Google Cloud Console Project (with Maps & Gemini APIs enabled)
- Firebase Project

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd AMD_WORKSHOP
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup Environment Variables:
   Copy `.env.example` to `.env` and add your API keys:
   ```bash
   cp .env.example .env
   ```

4. Run locally:
   ```bash
   npm run dev
   ```

### Testing

Run the automated test suite (Node.js built-in runner):
```bash
npm test
```

## 🏗️ Deployment (Google Cloud Run)

This app is production-ready and configured for Cloud Run container deployment.

1. Build the production bundle:
   ```bash
   npm run build
   ```

2. Build and push the Docker image:
   ```bash
   docker build -t gcr.io/[PROJECT_ID]/nutrisense .
   docker push gcr.io/[PROJECT_ID]/nutrisense
   ```

3. Deploy using the included configuration:
   ```bash
   gcloud run services replace cloud-run.yaml
   ```

## 📏 Evaluation Criteria Checklist

- [x] **Repo Size**: Under 1 MB (Vanilla JS/CSS, no bloated assets).
- [x] **Smart Features**: Multimodal AI vision, dynamic chat, macro planning.
- [x] **Google Services**: Gemini API, Firebase Auth/DB, Maps Places API.
- [x] **Security**: API key validation, XSS sanitization, Rate-limiting token bucket.
- [x] **Efficiency**: In-memory + LocalStorage 2-level caching to prevent API abuse.
- [x] **Design**: Premium glassmorphism, responsive grid, dynamic ambient glow.
- [x] **Uniqueness**: Built-in generic Indian food dataset, voice-to-text fallback.
- [x] **Accessibility**: ARIA live regions, focus trapping, semantic HTML.
- [x] **Testing**: 3 comprehensive test suites passing natively via Node runner.

## 📜 License
MIT
