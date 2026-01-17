# Example API Responses

## Good Candidate (High Score)

### Request
```json
POST /analyze

{
  "jobDescription": "Senior Full-Stack Developer with 5+ years React, Node.js, AWS experience",
  "cvText": "Mar - 6 years Full-Stack Developer\nExpert in React, Node.js, Docker, AWS\nLed team of 3 developers\nB.S. Computer Science"
}
```

### Response (Score: 78%)
```json
{
  "success": true,
  "interviewChance": 78,
  "recommendation": {
    "level": "Good",
    "message": "Good candidate - recommended for interview",
    "color": "blue"
  },
  "breakdown": {
    "keywordScore": 85,
    "aiScore": 75,
    "weights": {
      "keyword": 0.3,
      "ai": 0.7
    }
  },
  "aspects": {
    "skillsMatch": {
      "score": 80,
      "weight": 0.35,
      "feedback": "Strong alignment with required technical skills. Candidate has demonstrated expertise in React, Node.js, and AWS which are core requirements. Docker experience is a valuable addition."
    },
    "experienceQuality": {
      "score": 75,
      "weight": 0.30,
      "feedback": "Solid 6 years of relevant experience exceeding the 5-year requirement. Team leadership experience demonstrates growth and responsibility. Experience appears consistent and progressive."
    },
    "educationFit": {
      "score": 85,
      "weight": 0.15,
      "feedback": "Computer Science degree from a reputable institution meets and exceeds requirements. Strong academic foundation for the role."
    },
    "careerGrowth": {
      "score": 70,
      "weight": 0.20,
      "feedback": "Career shows positive progression with team leadership responsibilities. Could benefit from more senior-level achievements or larger team management experience."
    }
  },
  "strengths": [
    "Matches 5 required skills including: react, node.js, aws, docker",
    "6+ years of relevant experience exceeds requirement",
    "Strong technical foundation with modern tech stack",
    "Team leadership experience",
    "Computer Science degree from reputable institution"
  ],
  "weaknesses": [
    "No mention of Kubernetes or advanced orchestration",
    "Limited detail on scale of projects handled",
    "Could provide more specifics on AWS services used"
  ],
  "summary": "Strong candidate with solid technical skills and relevant experience. Good culture fit with demonstrated leadership. Definitely worth interviewing.",
  "detailedAssessment": {
    "summary": "Strong candidate with solid technical foundation and relevant experience.",
    "recommendation": "Recommend",
    "keyStrengths": [
      "Exceeds experience requirement",
      "Strong technical skill match",
      "Leadership experience"
    ],
    "keyWeaknesses": [
      "Some gaps in advanced cloud technologies",
      "Limited large-scale project details"
    ],
    "redFlags": []
  }
}
```

---

## Moderate Candidate (Medium Score)

### Request
```json
POST /analyze

{
  "jobDescription": "Senior Backend Developer - 5+ years Python, Django, AWS, PostgreSQL",
  "cvText": "Sarah - 3 years Backend Developer\nPython, Flask, MySQL\nBuilt REST APIs\nOnline bootcamp graduate"
}
```

### Response (Score: 52%)
```json
{
  "success": true,
  "interviewChance": 52,
  "recommendation": {
    "level": "Moderate",
    "message": "Moderate fit - consider for interview if positions available",
    "color": "yellow"
  },
  "breakdown": {
    "keywordScore": 45,
    "aiScore": 55,
    "weights": {
      "keyword": 0.3,
      "ai": 0.7
    }
  },
  "aspects": {
    "skillsMatch": {
      "score": 55,
      "weight": 0.35,
      "feedback": "Partial alignment. Has Python but not Django. Flask experience shows understanding of Python web frameworks. Missing AWS completely. MySQL instead of PostgreSQL is workable but not ideal."
    },
    "experienceQuality": {
      "score": 45,
      "weight": 0.30,
      "feedback": "Only 3 years experience falls short of 5-year requirement. Experience seems adequate but limited in scope. REST API experience is relevant but appears basic level."
    },
    "educationFit": {
      "score": 40,
      "weight": 0.15,
      "feedback": "Bootcamp background is acceptable but less robust than traditional CS degree. May have gaps in fundamental computer science concepts."
    },
    "careerGrowth": {
      "score": 60,
      "weight": 0.20,
      "feedback": "Career is still early stage. Shows learning and development but hasn't yet demonstrated senior-level progression or leadership."
    }
  },
  "strengths": [
    "Matches 2 required skills: python, rest api",
    "Python web framework experience (Flask)",
    "Building APIs experience",
    "Database knowledge (MySQL)"
  ],
  "weaknesses": [
    "Missing 3 required skills: django, aws, postgresql",
    "2 years short of experience requirement",
    "No cloud platform experience",
    "Limited senior-level achievements",
    "Non-traditional education path"
  ],
  "summary": "Candidate has foundational skills but lacks depth and breadth for senior role. Could be considered for mid-level position or with significant upskilling plan.",
  "detailedAssessment": {
    "summary": "Partial match with growth potential but currently below senior level.",
    "recommendation": "Consider",
    "keyStrengths": [
      "Python proficiency",
      "API development experience",
      "Motivated learner"
    ],
    "keyWeaknesses": [
      "Insufficient years of experience",
      "Missing key technologies",
      "No cloud experience"
    ],
    "redFlags": []
  }
}
```

---

## Poor Candidate (Low Score)

### Request
```json
POST /analyze

{
  "jobDescription": "Senior Data Scientist - PhD in ML/Stats, 7+ years, Python, TensorFlow, PyTorch",
  "cvText": "Bob - Junior Web Developer\n1 year HTML/CSS/WordPress\nHigh school diploma\nLikes computers"
}
```

### Response (Score: 18%)
```json
{
  "success": true,
  "interviewChance": 18,
  "recommendation": {
    "level": "Very Low",
    "message": "Very weak candidate - do not recommend for interview",
    "color": "red"
  },
  "breakdown": {
    "keywordScore": 10,
    "aiScore": 20,
    "weights": {
      "keyword": 0.3,
      "ai": 0.7
    }
  },
  "aspects": {
    "skillsMatch": {
      "score": 15,
      "weight": 0.35,
      "feedback": "Critical mismatch. Candidate has no machine learning, data science, or Python experience. WordPress and HTML/CSS are completely unrelated to data science requirements. Zero overlap with required technical stack."
    },
    "experienceQuality": {
      "score": 10,
      "weight": 0.30,
      "feedback": "Fundamentally wrong experience. 1 year of web development experience is completely unrelated to data science. No analytics, statistics, or ML work evident. Experience gap of 6+ years."
    },
    "educationFit": {
      "score": 5,
      "weight": 0.15,
      "feedback": "High school diploma falls drastically short of PhD requirement. No evidence of advanced mathematics, statistics, or relevant coursework. This is a complete educational mismatch."
    },
    "careerGrowth": {
      "score": 20,
      "weight": 0.20,
      "feedback": "Career trajectory is in entirely different field. Shows interest in technology but path is not aligned with data science. Would require complete career pivot and years of education."
    }
  },
  "strengths": [
    "Has some technical experience",
    "Shows interest in technology field"
  ],
  "weaknesses": [
    "Missing ALL required skills: python, tensorflow, pytorch, machine learning, statistics",
    "6+ years short of experience requirement",
    "Wrong career field entirely (web dev vs data science)",
    "Massive education gap (high school vs PhD)",
    "No relevant technical skills whatsoever",
    "No evidence of mathematical or analytical capabilities"
  ],
  "summary": "Candidate is completely unqualified for this role. There is no overlap between their background and requirements. This appears to be either a mistaken application or someone who doesn't understand the role.",
  "detailedAssessment": {
    "summary": "Fundamental mismatch between candidate profile and role requirements.",
    "recommendation": "Not recommended",
    "keyStrengths": [],
    "keyWeaknesses": [
      "Wrong technical domain entirely",
      "Massive experience gap",
      "Critical education deficit"
    ],
    "redFlags": [
      "Application suggests misunderstanding of role requirements",
      "No transferable skills evident"
    ]
  }
}
```

---

## A/B Testing Comparison

All responses include A/B testing data:

```json
"abTesting": {
  "methodA_Keywords": {
    "score": 45,
    "approach": "Rule-based keyword matching",
    "strengths": [
      "Fast and deterministic",
      "Easy to understand",
      "No API costs"
    ],
    "limitations": [
      "Misses context and nuance",
      "Cannot judge quality of experience",
      "Simple pattern matching only"
    ]
  },
  "methodB_AI": {
    "score": 55,
    "approach": "Deep AI analysis with Claude",
    "strengths": [
      "Understands context and nuance",
      "Judges quality not just presence",
      "Provides detailed reasoning"
    ],
    "limitations": [
      "Slower (API call)",
      "Costs money per analysis",
      "Requires API key"
    ]
  },
  "scoreDifference": 10,
  "agreement": "Low"
}
```

**High Agreement** (difference < 15): Both methods agree on candidate quality
**Low Agreement** (difference >= 15): Methods disagree - usually AI catches nuance that keywords miss

---

## Error Responses

### Missing Required Fields
```json
{
  "success": false,
  "error": "Both jobDescription and cvText are required"
}
```

### Invalid API Key
```json
{
  "success": false,
  "error": "Claude AI analysis failed: Invalid API key"
}
```

### Text Too Short
```json
{
  "success": false,
  "error": "CV text is too short (minimum 100 characters)"
}
```

### File Upload Error
```json
{
  "success": false,
  "error": "Invalid file type. Only PDF, DOCX, and TXT files are allowed."
}
```

---

## Understanding the Scores

| Component | Weight | What It Measures |
|-----------|--------|------------------|
| Skills Match | 35% | Technical & soft skills alignment |
| Experience Quality | 30% | Relevance, level, and quality of experience |
| Education Fit | 15% | Educational background match |
| Career Growth | 20% | Career progression and trajectory |

**Final Score Formula:**
```
Keyword Score (30%) + AI Score (70%) = Final Interview Chance
```

**Brutally Honest Scoring:**
- 90-100: Exceptional (rare)
- 75-89: Strong match
- 60-74: Adequate
- 45-59: Partial match
- 30-44: Weak
- 0-29: Poor (most bad candidates)

The system intentionally doesn't inflate scores!
