# 🚀 Quick Start Guide

Get CV Matcher running in 3 minutes!

## Step 1: Install Dependencies (1 minute)
```bash
npm install
```

## Step 2: Set Up API Key (1 minute)

1. Copy the example env file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Claude API key:
   ```bash
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```

**Don't have a Claude API key?**
- Go to: https://console.anthropic.com/
- Sign up or log in
- Navigate to API Keys
- Create a new key

## Step 3: Start the Server (30 seconds)
```bash
npm start
```

You should see:
```
🚀 CV Matcher API Server Started
Port: 3000
```

## Step 4: Test It! (30 seconds)

Open a new terminal and run:
```bash
node test.js
```

This will:
- ✅ Check server health
- ✅ Test Claude API connection  
- ✅ Analyze a GOOD CV (should score ~70-80%)
- ✅ Analyze a BAD CV (should score ~20-30%)

## First Real Test

### Using Thunder Client (VS Code Extension):

1. Install Thunder Client in VS Code
2. Create new request:
   - Method: `POST`
   - URL: `http://localhost:3000/analyze`
   - Body (JSON):
   ```json
   {
     "jobDescription": "We need a Senior React Developer with 5+ years experience in React, Node.js, and AWS.",
     "cvText": "John Doe\nSenior Developer with 6 years React experience\n\nSkills: React, Node.js, JavaScript, TypeScript\n\nExperience:\n- Built scalable React applications\n- 6 years professional experience"
   }
   ```
3. Click Send

### Using curl:
```bash
curl -X POST http://localhost:3000/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "jobDescription": "Senior React Developer needed with 5+ years experience",
    "cvText": "John Doe - 6 years React experience, expert in JavaScript"
  }'
```

## Expected Result

You should get back:
```json
{
  "success": true,
  "interviewChance": 67,
  "recommendation": {
    "level": "Good",
    "message": "Good candidate - recommended for interview"
  },
  "strengths": [...],
  "weaknesses": [...],
  "aspects": {...}
}
```

## Next Steps

1. **Adjust scoring** - Edit `config/weights.config.js` to change how scores are calculated
2. **Test with files** - Use `/analyze-files` endpoint with PDF/DOCX uploads
3. **A/B Testing** - Compare keyword vs AI methods using dedicated endpoints
4. **Read full docs** - Check `README.md` for all features and configuration

## Troubleshooting

**"API key not found"**
- Make sure you created `.env` file
- Check the API key is correct

**"Claude API connection failed"**
- Verify your API key has credits
- Check your network connection
- Try: `curl http://localhost:3000/test-claude`

**"Server not running"**
- Start it with: `npm start`
- Check port 3000 isn't already in use

## 💡 Pro Tips

1. **Change weights easily**: Just edit numbers in `config/weights.config.js` - no code changes needed!

2. **Test with your own CV**: Replace the `cvText` in the request with your actual CV

3. **Brutal honesty**: If scores are low, that's intentional - the system doesn't sugarcoat!

4. **View configuration**: Visit `http://localhost:3000/config` to see current weights

---

**You're all set! 🎉**

Start testing with real CVs and job descriptions to see the magic happen!
