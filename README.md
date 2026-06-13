# 🤖 AI Resume Analyzer — Final Year Project

A full-stack MERN application that analyzes resumes, scores them, and matches them against job descriptions.

---

## 📁 Project Structure

```
ai-resume-analyzer/
├── client/                  # React Frontend (Vite + Tailwind)
│   ├── src/
│   │   ├── components/      # Navbar, ScoreRing, ProgressBar
│   │   ├── pages/           # HomePage, ResultsPage, HistoryPage
│   │   ├── utils/           # API calls, Context
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                  # Node.js + Express Backend
│   ├── controllers/
│   │   ├── parserController.js    # PDF/DOCX text extraction + parsing
│   │   ├── analyzeController.js   # Scoring + suggestions (rule-based + OpenAI)
│   │   └── matchController.js     # Job description keyword matching
│   ├── middleware/
│   │   └── upload.js              # Multer file upload config
│   ├── models/
│   │   └── Resume.js              # MongoDB schema
│   ├── routes/
│   │   ├── upload.js
│   │   ├── analyze.js
│   │   ├── match.js
│   │   └── history.js
│   ├── uploads/                   # Uploaded resume files (auto-created)
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── sample-resume.txt        # Test resume for demo
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js 18+ installed
- MongoDB (optional — app works without it)
- Git

---

### Step 1: Clone / Open in VS Code

```bash
# Navigate to the project folder
cd ai-resume-analyzer
```

---

### Step 2: Setup the Backend (Server)

```bash
cd server
npm install
```

Copy the env example file:
```bash
cp .env.example .env
```

Edit `.env` — leave `OPENAI_API_KEY` blank to use rule-based analysis (works without OpenAI):
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resumeanalyzer
OPENAI_API_KEY=
```

Start the backend:
```bash
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:5000
✅ MongoDB connected   ← (only if MongoDB is running)
```

---

### Step 3: Setup the Frontend (Client)

Open a **new terminal**:
```bash
cd client
npm install
npm run dev
```

You should see:
```
  VITE v5.x  ready in 300ms
  ➜  Local:   http://localhost:5173/
```

---

### Step 4: Open the App

Visit: **http://localhost:5173**

---

## 🧪 Testing Without a Real Resume

Use the `sample-resume.txt` file in the root.
- Copy the text into a `.docx` or `.pdf` file to test
- Or use any of your own PDF/DOCX resumes

---

## 🔑 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Backend port (default: 5000) | No |
| `MONGODB_URI` | MongoDB connection string | No (optional) |
| `OPENAI_API_KEY` | OpenAI API key for AI analysis | No (falls back to rule-based) |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload PDF/DOCX resume |
| POST | `/api/analyze` | Analyze resume + return score |
| POST | `/api/match` | Match resume vs job description |
| GET | `/api/history` | Get all past analyses (needs MongoDB) |
| DELETE | `/api/history/:id` | Delete an analysis |

---

## 🎓 Features Summary

| Feature | Status |
|---------|--------|
| PDF Upload & Parsing | ✅ |
| DOCX Upload & Parsing | ✅ |
| Resume Scoring (0–100) | ✅ |
| Skills Detection (50+ skills) | ✅ |
| Education Extraction | ✅ |
| Experience Extraction | ✅ |
| Job Description Matching | ✅ |
| Matching/Missing Keywords | ✅ |
| Improvement Suggestions | ✅ |
| ATS Optimization Tips | ✅ |
| MongoDB History | ✅ (optional) |
| OpenAI Integration | ✅ (optional) |
| Responsive UI | ✅ |

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: MongoDB + Mongoose (optional)
- **File Parsing**: pdf-parse (PDF), mammoth (DOCX), multer (upload)
- **AI**: OpenAI GPT-3.5 (optional) or rule-based scoring

---

## 🎓 For University Viva

This project demonstrates:
1. **Full-Stack Development**: React frontend + Express backend + MongoDB
2. **File Processing**: Parsing real PDF and DOCX files server-side
3. **NLP Concepts**: Keyword extraction, text analysis, scoring algorithms
4. **AI Integration**: OpenAI API with graceful rule-based fallback
5. **REST API Design**: Proper endpoints with error handling
6. **Component Architecture**: Reusable React components with Context API
7. **Responsive Design**: Tailwind CSS with modern UI/UX principles
