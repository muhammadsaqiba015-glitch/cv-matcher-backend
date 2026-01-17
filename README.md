# CV Matcher - AI-Powered Resume Analysis System

An intelligent CV matching system that analyzes resumes against job descriptions using hybrid AI + keyword matching to predict interview chances with brutal honesty.

## 🎯 Features

- **Hybrid Analysis**: Combines keyword matching (30%) + Claude AI analysis (70%)
- **Brutally Honest Scoring**: No bias - tells the truth about candidate fit
- **Detailed Breakdown**: Scores across 4 key aspects (Skills, Experience, Education, Career Growth)
- **Configurable Weights**: Easy adjustment of scoring parameters
- **A/B Testing**: Compare keyword vs AI analysis methods
- **File Upload Support**: Accept PDF, DOCX, and TXT files
- **Explainable Results**: Clear strengths, weaknesses, and missing skills

## 📋 Prerequisites

- Node.js (v16 or higher)
- Claude API key from Anthropic
- npm or yarn

## 🚀 Installation

1. **Clone/Create the project**
   ```bash
   cd cv-matcher
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Claude API key:
   ```
   ANTHROPIC_API_KEY=your_actual_api_key_here
   PORT=3000
   NODE_ENV=development
   ```

4. **Create uploads directory**
   ```bash
   mkdir uploads
   ```

## 🏃 Running the Server

### Development mode (with auto-reload)
```bash
npm run dev
```

### Production mode
```bash
npm start
```

Server will start at `http://localhost:3000`

## 📡 API Endpoints

### 1. Health Check
```bash
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "message": "CV Matcher API is running",
  "timestamp": "2025-01-13T..."
}
```

### 2. Test Claude Connection
```bash
GET /test-claude
```

### 3. Analyze CV (Text Input)
```bash
POST /analyze
Content-Type: application/json

{
  "jobDescription": "We are looking for a Senior Node.js Developer...",
  "cvText": "John Doe - Software Engineer with 5 years experience..."
}
```

**Response:**
```json
{
  "success": true,
  "interviewChance": 67,
  "recommendation": {
    "level": "Good",
    "message": "Good candidate - recommended for interview",
    "color": "blue"
  },
  "breakdown": {
    "keywordScore": 70,
    "aiScore": 65,
    "weights": {
      "keyword": 0.3,
      "ai": 0.7
    }
  },
  "aspects": {
    "skillsMatch": {
      "score": 60,
      "weight": 0.35,
      "feedback": "Strong Node.js and React experience..."
    },
    "experienceQuality": {
      "score": 75,
      "weight": 0.30,
      "feedback": "Solid 5 years of relevant experience..."
    },
    "educationFit": {
      "score": 80,
      "weight": 0.15,
      "feedback": "CS degree meets requirements..."
    },
    "careerGrowth": {
      "score": 55,
      "weight": 0.20,
      "feedback": "Lateral moves, limited progression..."
    }
  },
  "strengths": [
    "Matches 8 required skills including: node.js, react, sql",
    "5+ years relevant experience",
    "Strong backend fundamentals"
  ],
  "weaknesses": [
    "Missing 3 required skills: docker, aws, kubernetes",
    "No cloud experience",
    "Limited leadership experience"
  ],
  "summary": "Candidate has strong technical foundation...",
  "abTesting": {
    "methodA_Keywords": { "score": 70, ... },
    "methodB_AI": { "score": 65, ... },
    "scoreDifference": 5,
    "agreement": "High"
  }
}
```

### 4. Analyze CV (File Upload)
```bash
POST /analyze-files
Content-Type: multipart/form-data

cvFile: [PDF/DOCX/TXT file]
jdFile: [PDF/DOCX/TXT file] (optional)
jdText: "Job description text..." (optional if jdFile provided)
```

### 5. Keyword-Only Analysis (A/B Testing)
```bash
POST /analyze-keywords-only
```

### 6. AI-Only Analysis (A/B Testing)
```bash
POST /analyze-ai-only
```

### 7. View Configuration
```bash
GET /config
```

## 🔧 Configuration

Edit `config/weights.config.js` to adjust scoring behavior:

```javascript
module.exports = {
  // Main scoring weights (must sum to 1.0)
  scoring: {
    keywordWeight: 0.3,  // Change to 0.4 for more keyword influence
    aiWeight: 0.7        // Change to 0.6 accordingly
  },
  
  // Aspect weights (must sum to 1.0)
  aspects: {
    skillsMatch: 0.35,
    experienceQuality: 0.30,
    educationFit: 0.15,
    careerGrowth: 0.20
  },
  
  // Keyword matching rules
  keywords: {
    exactMatchPoints: 10,
    partialMatchPoints: 5,
    missingRequiredPenalty: -8
  },
  
  // Interview chance thresholds
  thresholds: {
    excellent: 80,    // >= 80% = Excellent
    good: 65,         // >= 65% = Good
    moderate: 45,     // >= 45% = Moderate
    low: 30,          // >= 30% = Low
    veryLow: 0        // < 30% = Very Low
  }
};
```

## 🧪 Testing with Postman/Thunder Client

### Example 1: Simple Text Analysis
```http
POST http://localhost:3000/analyze
Content-Type: application/json

{
  "jobDescription": "We need a Senior Full-Stack Developer with 5+ years experience in React, Node.js, AWS, and Docker. Must have strong communication skills and experience leading teams.",
  "cvText": "John Doe\nSoftware Engineer\n\n7 years of experience building web applications.\n\nSkills:\n- React.js (5 years)\n- Node.js (6 years)\n- MongoDB, PostgreSQL\n- Git, Agile\n\nExperience:\nSenior Developer at TechCorp (2020-Present)\n- Built scalable microservices\n- Led team of 3 developers\n\nEducation:\nB.S. Computer Science, MIT"
}
```

### Example 2: File Upload
```http
POST http://localhost:3000/analyze-files
Content-Type: multipart/form-data

cvFile: @/path/to/john_doe_cv.pdf
jdText: "Senior React Developer needed..."
```

## 📊 Score Interpretation

| Score | Level | Recommendation |
|-------|-------|----------------|
| 80-100 | Excellent | Highly recommend for interview |
| 65-79 | Good | Recommend for interview |
| 45-64 | Moderate | Consider if positions available |
| 30-44 | Low | Not recommended unless desperate |
| 0-29 | Very Low | Do not recommend |

## 🎯 How It Works

### Phase 1: Keyword Matching (30% weight)
1. Extracts skills, experience years, education from JD
2. Finds exact and partial matches in CV
3. Calculates score based on matches/misses
4. Fast, deterministic, rule-based

### Phase 2: AI Analysis (70% weight)
1. Sends JD + CV to Claude API
2. Gets detailed analysis across 4 aspects:
   - Skills Match (35% weight)
   - Experience Quality (30% weight)
   - Education Fit (15% weight)
   - Career Growth (20% weight)
3. Understands context and nuance
4. Provides explanations and reasoning

### Final Score Calculation
```
Final Score = (Keyword Score × 0.3) + (AI Score × 0.7)
```

## 🛠️ Project Structure

```
cv-matcher/
├── config/
│   └── weights.config.js       # Configurable scoring weights
├── services/
│   ├── keywordMatcher.js       # Phase 1: Keyword analysis
│   ├── claudeAnalyzer.js       # Phase 2: AI analysis
│   └── scoreCalculator.js      # Combines both scores
├── utils/
│   ├── textExtractor.js        # PDF/DOCX text extraction
│   └── prompts.js              # Claude AI prompts
├── uploads/                    # Temporary file storage
├── server.js                   # Express server
├── package.json
└── .env                        # Environment variables
```

## 🔐 Security Notes

- Never commit your `.env` file
- Keep your Claude API key secure
- Uploaded files are automatically deleted after processing
- File size limit: 10MB
- Allowed file types: PDF, DOCX, TXT

## 🐛 Troubleshooting

### Claude API Errors
```bash
# Test your API connection
curl http://localhost:3000/test-claude
```

If it fails, check:
1. Is your API key correct in `.env`?
2. Do you have API credits?
3. Is your network allowing API calls?

### File Upload Issues
- Ensure `uploads/` directory exists
- Check file size (max 10MB)
- Verify file type is PDF, DOCX, or TXT

### Low Scores
The system is designed to be brutally honest:
- Missing skills = lower score
- Weak experience = lower score
- This is intentional - no inflation!

## 📈 A/B Testing

Compare keyword vs AI analysis:

1. **Test Keyword Method:**
   ```bash
   POST /analyze-keywords-only
   ```

2. **Test AI Method:**
   ```bash
   POST /analyze-ai-only
   ```

3. **Test Combined:**
   ```bash
   POST /analyze
   ```

Review the `abTesting` field in responses to see method comparison.

## 🚀 Future Enhancements

- [ ] Batch processing (multiple CVs at once)
- [ ] Historical tracking and comparison
- [ ] Custom skill taxonomy
- [ ] Integration with ATS systems
- [ ] PDF report generation
- [ ] Email notifications
- [ ] Frontend dashboard

## 📝 License

MIT

## 👨‍💻 Author

Built by Mar at Markaz

---

**Remember**: This system is designed to be brutally honest. If scores seem low, that's because the candidate genuinely doesn't match well. Trust the AI - it's not being mean, it's being accurate!
