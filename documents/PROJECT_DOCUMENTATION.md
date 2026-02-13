# Voice Event Planner - Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [System Architecture](#system-architecture)
3. [Setup & Installation](#setup--installation)
4. [Configuration](#configuration)
5. [Features](#features)
6. [Technical Stack](#technical-stack)
7. [Project Structure](#project-structure)
8. [Running the Application](#running-the-application)
9. [API Integration](#api-integration)
10. [Troubleshooting](#troubleshooting)

---

## Project Overview

**Voice Event Planner** is a sophisticated React-based web application that enables users to plan events through natural voice conversations. The application leverages advanced AI technologies to provide intelligent, context-aware recommendations for event planning.

### Key Features
- Real-time voice transcription
- AI-powered conversational assistance
- Event planning recommendations
- Vendor database integration
- Prompt optimization for cost efficiency
- Browser-based speech synthesis

### Technology Highlights
- **Frontend**: React 19 with Vite
- **Speech Recognition**: Whisper (OpenAI local transcription)
- **AI Engine**: Google Gemini 2.0 Flash
- **Optimization**: ScaleDown API (60% token reduction)
- **Animation**: Framer Motion
- **Runtime**: Node.js

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                   │
│  - Voice Recording & Playback                                │
│  - Chat Interface                                            │
│  - UI/UX Components (Lucide Icons, Framer Motion)           │
└─────────────────────────────────────────────────────────────┘
                            │
                            ├─────────────────┐
                            │                 │
                            ▼                 ▼
            ┌──────────────────────┐  ┌──────────────────┐
            │ Whisper Server       │  │ Google Gemini    │
            │ (Python Flask)       │  │ (AI API)         │
            │ Port: 5000           │  │ Cloud Service    │
            │ - Transcription      │  │ - LLM Response   │
            └──────────────────────┘  └──────────────────┘
                                              │
                                              ▼
                                    ┌──────────────────┐
                                    │ ScaleDown API    │
                                    │ - Optimization   │
                                    │ - Token Reduction│
                                    └──────────────────┘
```

### Data Flow

1. **User Input**: Voice audio captured from microphone
2. **Transcription**: Audio sent to Whisper server for transcription
3. **Processing**: Transcribed text combined with conversation history
4. **Optimization**: Prompt optimized via ScaleDown API
5. **AI Response**: Optimized prompt sent to Gemini API
6. **Output**: Response displayed in chat and spoken aloud

---

## Setup & Installation

### Prerequisites
- Node.js (v16.0.0 or higher)
- Python 3.9+
- npm or yarn package manager
- FFmpeg (for local Whisper transcription)

### Step 1: Clone/Download Project
```bash
# Navigate to project directory
cd "path/to/New folder"
```

### Step 2: Install Frontend Dependencies
```bash
npm install
```

### Step 3: Install Python Dependencies
```bash
pip install flask flask-cors openai
```

### Step 4: Verify FFmpeg Installation
FFmpeg is required for Whisper local transcription. On Windows:
- Download from: https://ffmpeg.org/download.html
- Extract to `C:\ffmpeg\` or set `FFMPEG_PATH` environment variable
- Verify: `ffmpeg -version`

---

## Configuration

### Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Gemini API Key (Google Cloud)
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# ScaleDown API Key (Prompt Optimization)
VITE_SCALEDOWN_API_KEY=your_scaledown_api_key_here

# Whisper Server Configuration
VITE_WHISPER_SERVER_URL=http://127.0.0.1:5000
VITE_USE_LOCAL_WHISPER=true
```

### Obtaining API Keys

#### Google Gemini API
1. Visit: https://aistudio.google.com
2. Create a new API key
3. Copy and paste into `.env`

#### ScaleDown API
1. Visit: https://scaledown.ai
2. Sign up and generate API key
3. Copy and paste into `.env`

---

## Features

### 1. Voice Interaction
- **Real-time Recording**: Capture voice input directly from browser
- **Local Transcription**: Whisper-based speech-to-text (no cloud dependency)
- **Recording Visualizer**: Animated bars showing audio levels
- **Speech Synthesis**: Browser built-in text-to-speech for responses

### 2. AI Conversation Engine
- **Context Awareness**: Maintains conversation history (last 6 messages)
- **Event Data Integration**: Access to vendor and event template databases
- **Natural Language Processing**: Gemini AI for human-like responses
- **Error Fallback**: Graceful error handling and user feedback

### 3. Event Planning Features
- **Vendor Recommendations**: Suggest vendors based on event type
- **Budget Planning**: Calculate costs and suggest alternatives
- **Timeline Management**: Generate event schedules
- **Customization**: Personalized recommendations

### 4. Optimization
- **Token Reduction**: 60% prompt size reduction via ScaleDown
- **Cost Efficiency**: Lower API costs while maintaining quality
- **Prompt Engineering**: Optimized context delivery

### 5. User Interface
- **Responsive Design**: Works on desktop and mobile
- **Smooth Animations**: Framer Motion integration
- **Real-time Status**: Visual feedback during processing
- **Chat History**: Persistent message display

---

## Technical Stack

### Frontend
| Package | Version | Purpose |
|---------|---------|---------|
| React | 19.2.0 | UI Framework |
| Vite | 7.3.1 | Build Tool & Dev Server |
| Framer Motion | 12.34.0 | Animation Library |
| Lucide React | 0.563.0 | Icon Library |
| Axios | 1.13.5 | HTTP Client |
| @google/generative-ai | 0.24.1 | Gemini API SDK |
| OpenAI | 6.21.0 | OpenAI SDK (fallback) |

### Backend
| Component | Technology | Purpose |
|-----------|-----------|---------|
| Web Server | Flask | Python REST API |
| CORS Handling | Flask-CORS | Cross-origin requests |
| Speech Recognition | Whisper | Audio transcription |
| Temp Storage | Python tempfile | Audio file handling |

### Development Tools
| Tool | Version | Purpose |
|------|---------|---------|
| ESLint | 9.39.1 | Code Quality |
| Node.js Build System | Vite 7.3.1 | Fast builds |

---

## Project Structure

```
New folder/
├── src/
│   ├── App.jsx                 # Main React component
│   ├── App.css                 # Styling
│   ├── main.jsx                # React entry point
│   ├── index.css               # Global styles
│   ├── assets/                 # Static assets
│   └── data/
│       └── event_data.json     # Event templates & vendor data
├── public/                      # Public assets
├── documents/                   # PROJECT DOCUMENTATION (THIS FOLDER)
├── index.html                   # HTML entry point
├── package.json                 # NPM dependencies
├── whisper_server.py            # Python Whisper transcription server
├── vite.config.js               # Vite configuration
├── eslint.config.js             # ESLint rules
├── .env                         # Environment variables (create this)
└── README.md                    # Project readme

```

---

## Running the Application

### Start Development Environment

#### Terminal 1: Whisper Transcription Server
```bash
python whisper_server.py
# Expected output: "Running on http://127.0.0.1:5000"
```

#### Terminal 2: React Development Server
```bash
npm run dev
# Expected output: "VITE v7.3.1 ready in XXX ms
# ➜  Local:   http://localhost:5176/
# ➜  press h to show help"
```

#### Terminal 3 (Optional): ESLint Monitoring
```bash
npm run lint
```

### Production Build

```bash
# Build for production
npm run build

# Preview build locally
npm run preview
```

### Available npm Scripts
```json
{
  "dev": "vite",                    // Start dev server
  "build": "vite build",            // Production build
  "lint": "eslint .",               // Run linter
  "preview": "vite preview"         // Preview production build
}
```

---

## API Integration

### Google Gemini API

**Endpoint**: REST API (via @google/generative-ai SDK)

**Model**: `gemini-2.0-flash`

**Request Format**:
```javascript
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
const response = await model.generateContent({
  contents: [
    { role: 'user', parts: [{ text: userPrompt }] },
    { role: 'model', parts: [{ text: aiResponses }] }
  ]
});
```

**Features**:
- Conversation history support
- Context-aware responses
- Multi-turn dialogue

### Whisper API

**Endpoint**: `http://127.0.0.1:5000/transcribe` (Local)

**Request Format**:
```bash
POST /transcribe
Content-Type: multipart/form-data

audio: <binary_audio_file>
```

**Response Format**:
```json
{
  "transcript": "transcribed text here",
  "model": "large"
}
```

### ScaleDown API

**Endpoint**: HTTPS REST API

**Purpose**: Prompt optimization and compression

**Authorization**: Bearer Token

**Request Format**:
```bash
POST /api/optimize
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "prompt": "full prompt text here",
  "model": "gemini-pro"
}
```

**Response**: Optimized prompt (typically 60% size reduction)

---

## Troubleshooting

### Issue: Whisper Server Won't Start
**Solution**:
- Verify FFmpeg is installed: `ffmpeg -version`
- Check Python dependencies: `pip install flask flask-cors openai`
- Ensure port 5000 is not in use: `netstat -ano | findstr :5000`

### Issue: "Module not found" Errors
**Solution**:
```bash
# Clear node_modules and reinstall
rm -r node_modules package-lock.json
npm install
```

### Issue: API Keys Not Working
**Solution**:
- Verify `.env` file exists in root directory
- Check Vite can access variables: `import.meta.env.VITE_*`
- Ensure no trailing spaces in `.env` values
- Verify API keys are valid and have proper quota

### Issue: Voice Recording Not Working
**Solution**:
- Check browser permissions for microphone
- Verify HTTPS (local development uses localhost)
- Test microphone in browser settings
- Check console for WebAudio API errors

### Issue: Slow Response Times
**Solution**:
- Verify ScaleDown API is working (60% token reduction)
- Check network connection speed
- Monitor Gemini API quota and rate limits
- Review conversation history length (max 6 messages)

### Issue: Transcription Accuracy Problems
**Solution**:
- Ensure FFmpeg is properly configured
- Verify audio device quality
- Check Whisper server logs
- Try different audio formats (WAV, MP3)

---

## Performance Optimization

### Front-End Optimization
- Vite provides instant module serving with hot reload
- Framer Motion uses GPU acceleration for animations
- Lazy loading of components where applicable

### Back-End Optimization
- ScaleDown API reduces token usage by 60%
- Local Whisper eliminates cloud API latency
- Conversation history limited to last 6 messages
- Request caching for repeated queries

### Cost Optimization
- Local Whisper (free) vs Cloud Speech Recognition (paid)
- Prompt optimization reduces Gemini API costs
- Efficient context management

---

## Development Best Practices

### Code Style
- ESLint configured for React best practices
- Consistent formatting with Vite build system
- Component-based architecture

### Testing
- Manual testing in browser during development
- Console error/warning monitoring
- API integration testing with real services

### Deployment
- Build optimization with Vite's production mode
- Static file serving from `dist/` directory
- Environment variable management for different stages

---

## Support & Resources

### Documentation Links
- [Vite Documentation](https://vitejs.dev)
- [React Documentation](https://react.dev)
- [Google Generative AI SDK](https://github.com/google/generative-ai-js)
- [OpenAI Whisper](https://github.com/openai/whisper)
- [Framer Motion Docs](https://www.framer.com/motion)

### Community
- React Discussions: https://discuss.react.dev
- Vite Issues: https://github.com/vitejs/vite/issues
- Google AI Forum: https://support.google.com/generative-ai

---

## License & Credits

This project integrates multiple open-source and commercial technologies:
- **React**: Licensed under MIT
- **Vite**: Licensed under MIT
- **Whisper**: Licensed under MIT (OpenAI)
- **Framer Motion**: Licensed under MIT
- **Lucide Icons**: Licensed under ISC
- **Google Generative AI**: Subject to Google's Terms of Service

---

**Last Updated**: February 2026  
**Version**: 1.0.0  
**Status**: Production Ready
