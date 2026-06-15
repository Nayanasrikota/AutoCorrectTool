# Instant Corrector — AI-Driven Autocorrect Tool 🌐📝

Instant Corrector is a sophisticated, full-stack, AI-driven writing and text optimization application. It integrates real-time keyboard-intercept autocorrection, client-side spelling engines, and advanced cloud-hosted semantic linting. The application operates securely inside a developer workspace, keeping sensitive Gemini API keys hidden in the Express backend server while offering premium, low-latency, and fluid text formatting in the writing console.

🎨 Creative Architecture & Tech Stack
This section outlines the entire technology structure of Instant Corrector.

┌────────────────────────────────────────────────────────┐
│                      FRONTEND                          │
│  React 19 (TypeScript) + Tailwind CSS (v4) + motion    │
└───────────────────────────┬────────────────────────────┘
                            │ (Secure JSON API Calls)
                            ▼
┌────────────────────────────────────────────────────────┐
│                      BACKEND                           │
│  Express Server + Vite Native Middleware Integration   │
└───────────────────────────┬────────────────────────────┘
                            │ (Secure Server-to-Server)
                            ▼
┌────────────────────────────────────────────────────────┐
│                    INTELLIGENCE                        │
│             Gemini 3.5 AI Engine + TF.js               │
└────────────────────────────────────────────────────────┘

1. Frontend Architecture
The client interface focuses on high-density performance, comfortable negative space, motion design principles, and absolute accessibility.

- **Framework:** React 19 utilizing TypeScript for bulletproof typing.
- **Aesthetic Styling:** Tailwind CSS v4 featuring natural layout variables. Includes deep indigo and dark slate themes for prolonged safe screen reading.
- **Micro-Animations:** Fluid motion-powered transitions implementing subtle scale transformations, entry staggers, and pulse states.
- **Icons:** Clean, modern stroke vectors parsed dynamically from `lucide-react`.
- **Typo Catching:** Quick custom listener capturing keystrokes (like typing a spacebar) for immediate, on-device local corrections.

2. Backend & API Services
Instant Corrector implements a full-stack, CORS-isolated proxy architecture to prevent Client-Side API credential leakage.

- **Development / Production Server:** Express.js custom server binding securely to `0.0.0.0:3000`.
- **Middleware Compilation:** Integrated Vite Middleware matching dynamic compilation routes on-the-fly (`createViteServer` modes) in development.
- **Compilation Pipe:** Bundled elegantly during production builds into a standalone CommonJS (`.cjs`) single bundle using `esbuild` for maximum startup performance.
- **Persistence:** Secure React state hooks combined container-side with localized synchronization (`localStorage`) keeping real-time metrics, active draft text, and user correction history persisted.

3. Correction & Language Intelligence
Deep conceptual linguistic analysis powers instant suggestions.

- **Core Engine:** Gemini AI Systems via the `@google/genai` TypeScript SDK. Handles natural grammar syntax, style shifts, and contextual vocabulary improvements.
- **Quality Grade Metrics:** Automatically measures and returns grades (Accuracy, Clarity, Fluency) depending on your selected style mode (Professional, Academic, Casual, or Creative).
- **On-Device NN Translator:** Uses local client dictionary matching and predictive weights via `@tensorflow/tfjs` for classic typing mistakes (like correcting "teh" to "the" instantly as you press spacebar).

---

🚀 Getting Started

### Prerequisites
- **Node.js:** v18 or newer
- **npm:** v9 or newer
- An active Google Gemini API key configured securely in the environment.

### Installation & Environment Configuration
1. Clone or extract the project to your local directory.
2. In your root folder, copy `.env.example` to `.env` or verify the keys are configured in your system environment parameters:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
3. Install required system and applet packages:
   ```bash
   npm install
   ```

### Launch the Development Server
Launch the development proxy server:
```bash
npm run dev
```
The server will boot and run on http://localhost:3000.

### Production Build & Deployment
Compile and optimize the software for high-scale production deployment:
```bash
npm run build
npm start
```

---

📂 Code Directory Structure
```
.
├── server.ts                  # Hybrid Express server & API routes
├── vite.config.ts             # React build/optimization configurations
├── package.json               # System dependencies and npm run commands
├── .env.example               # Example configurations template
├── src/
│   ├── main.tsx               # Primary React application entrypoint
│   ├── App.tsx                # Main Writing Desk workspace and core state hub
│   ├── types.ts               # Core TypeScript definitions and interface schemas
│   ├── index.css              # Custom Tailwind base layer variables
│   └── utils/                 # Utility files and helper components
│       └── tfEngine.ts        # Client-side spelling arrays & TensorFlow rules
```

---

📜 License
Distributable under the MIT License. Created as a professional portfolio workspace.