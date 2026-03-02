# UrbanShield AI – Smart Infrastructure Risk & Intelligence Platform

A modern, full-stack infrastructure monitoring and risk management dashboard. Monitor bridges, water pumps, and transformers with real-time health scoring, risk assessment, anomaly simulation, and an AI-powered chatbot.

---

## Tech Stack

| Layer    | Technologies                                                      |
| -------- | ----------------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite, TailwindCSS v4, Recharts, Lucide     |
| Backend  | FastAPI, SQLAlchemy 2.0, Pydantic v2, SQLite (PostgreSQL-ready)   |
| AI       | Ollama (llama3) – local LLM for infrastructure risk analysis      |

---

## Project Structure

```
UrbanShield/
├── backend/
│   ├── app/
│   │   ├── core/          # Config & database setup
│   │   ├── models/        # SQLAlchemy ORM models
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   ├── services/      # Business logic (health, risk, chat)
│   │   ├── routers/       # FastAPI route handlers
│   │   ├── utils/         # Scoring algorithms
│   │   └── main.py        # App entry point
│   ├── seed.py            # Database seeder
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios instance
│   │   ├── components/    # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── pages/         # Dashboard & AssetDetails
│   │   ├── types/         # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   └── .env
└── README.md
```

---

## Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 18+
- (Optional) Ollama installed – for AI chatbot

### 1. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Seed the database
python seed.py

# Start the server
uvicorn app.main:app --reload --port 8000
```

The API will be available at **http://localhost:8000**.
Interactive docs at **http://localhost:8000/docs**.

### 2. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The app will be available at **http://localhost:5173**.

### 3. Ollama (Optional – for AI Chat)

```bash
# Install Ollama from https://ollama.ai
ollama pull llama3
ollama serve
```

The chat widget will connect to Ollama at `http://localhost:11434`.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable         | Default                         | Description              |
| ---------------- | ------------------------------- | ------------------------ |
| `DATABASE_URL`   | `sqlite:///./urban.db`          | Database connection URL  |
| `OLLAMA_BASE_URL`| `http://localhost:11434`        | Ollama server URL        |
| `OLLAMA_MODEL`   | `llama3`                        | LLM model name           |
| `CORS_ORIGINS`   | `["http://localhost:5173"]`     | Allowed CORS origins     |

### Frontend (`frontend/.env`)

| Variable        | Default                  | Description       |
| --------------- | ------------------------ | ----------------- |
| `VITE_API_URL`  | `http://localhost:8000`  | Backend API URL   |

---

## API Endpoints

| Method | Endpoint                          | Description                    |
| ------ | --------------------------------- | ------------------------------ |
| GET    | `/assets`                         | List all assets                |
| POST   | `/assets`                         | Create a new asset             |
| GET    | `/assets/{id}`                    | Get asset by ID                |
| GET    | `/assets/{id}/metrics`            | Get asset metric history       |
| POST   | `/assets/{id}/simulate-anomaly`   | Simulate sensor anomaly        |
| GET    | `/dashboard/summary`              | Dashboard summary stats        |
| GET    | `/dashboard/ranking`              | Assets ranked by risk          |
| POST   | `/chat`                           | Chat with AI about an asset    |
| GET    | `/health`                         | Health check                   |

---

## Features

- **Dashboard** – Summary cards, risk ranking table, trend charts, asset grid
- **Asset Details** – Sensor readings, health/risk charts, detailed stats
- **Anomaly Simulation** – One-click anomaly injection with recalculated scores
- **AI Chatbot** – Ask questions about any asset's risk state (powered by Ollama)
- **Dark Theme** – Modern, professional dashboard aesthetic

---

## Future Upgrades

- 🗺️ Real geospatial map (Mapbox/Leaflet)
- 📊 Time-series database (InfluxDB/TimescaleDB)
- 🔔 Alert system with WebSocket notifications
- 👥 Multi-tenant support with auth (JWT)
- 📱 Mobile-responsive layout
- 🐳 Docker Compose for one-command deployment
- 🧪 Automated tests (pytest + Vitest)
- 📈 Advanced analytics with ML-based prediction
- 🔄 Real-time data ingestion via MQTT/Kafka
