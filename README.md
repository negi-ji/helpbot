# HelpBot

An AI-powered assistant that understands natural language, checks availability, and helps users book appointments through a simple chat interface.

Built with a FastAPI backend, a React frontend, and Google Gemini as the reasoning engine.

## What it does

- Understands messages written in everyday language, including Hinglish
- Checks available time slots before suggesting a booking
- Books appointments and stores them in a local database
- Asks the owner for approval before confirming sensitive actions
- Answers general questions like weather using external tools

## How it works

```
User message
    |
    v
Frontend (React + Vite)
    |
    v
Backend API (FastAPI)
    |
    v
AI Agent (Google Gemini)
    |
    +--> Tools (booking, weather, availability)
    |
    +--> Database (SQLite)
    |
    +--> Owner approval for sensitive actions
    |
    v
Reply to the user
```

The agent does not reply from fixed scripts. It reads the message, decides which tool is needed, calls that tool, and then forms a natural reply from the result.

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| AI model | Google Gemini |
| Database | SQLite |
| Version control | Git, GitHub |

## Project structure

```
helpbot/
├── backend/
│   ├── main.py          # API entry point
│   ├── agent.py         # AI agent and reasoning logic
│   ├── approval.py      # Owner approval flow
│   ├── database.py      # Database setup and queries
│   ├── tools/           # Booking, weather and other tools
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── index.html
│   └── package.json
└── .gitignore
```

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/negi-ji/helpbot.git
cd helpbot
```

### 2. Set up the backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file inside the `backend` folder:

```env
GEMINI_API_KEY=your_api_key_here
```

Start the backend:

```bash
uvicorn main:app --reload
```

### 3. Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Then open the local address shown in the terminal, usually `http://localhost:5173`.

## Security notes

- API keys are stored in a `.env` file and are never committed to GitHub
- The local database file is excluded from version control
- Sensitive actions require owner approval before they are completed

## Roadmap

- [ ] Telegram bot interface
- [ ] Long-term memory for returning users
- [ ] WhatsApp and Instagram interfaces
- [ ] Online deployment so the bot runs 24/7
- [ ] Payment support

## Author

Built by [negi-ji](https://github.com/negi-ji) while learning how real AI agents are designed and shipped.