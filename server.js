require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

// Services
const textExtractor = require('./utils/textExtractor');
const keywordMatcher = require('./services/keywordMatcher');
const claudeAnalyzer = require('./services/claudeAnalyzer');
const scoreCalculator = require('./services/scoreCalculator');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Configure multer for file uploads
// Configure multer for file uploads with proper file naming
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    // Preserve original file extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    const ext = path.extname(file.originalname)
    cb(null, file.fieldname + '-' + uniqueSuffix + ext)
  }
})

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOCX, and TXT files are allowed.'));
    }
  }
});

// ============================================
// ROUTES
// ============================================

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'CV Matcher API is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * Test Claude API connection
 */
app.get('/test-claude', async (req, res) => {
  try {
    const isConnected = await claudeAnalyzer.testConnection();
    res.json({
      success: true,
      message: 'Claude API connection successful',
      connected: isConnected
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Main analysis endpoint - accepts text inputs
 * POST /analyze
 * Body: {
 *   jobDescription: string,
 *   cvText: string
 * }
 */
app.post('/analyze', async (req, res) => {
  try {
    const { jobDescription, cvText } = req.body;

    // Validation
    if (!jobDescription || !cvText) {
      return res.status(400).json({
        success: false,
        error: 'Both jobDescription and cvText are required'
      });
    }

    if (jobDescription.trim().length < 50) {
      return res.status(400).json({
        success: false,
        error: 'Job description is too short (minimum 50 characters)'
      });
    }

    if (cvText.trim().length < 100) {
      return res.status(400).json({
        success: false,
        error: 'CV text is too short (minimum 100 characters)'
      });
    }

    console.log('Starting analysis...');
    console.log('JD length:', jobDescription.length);
    console.log('CV length:', cvText.length);

    // Phase 1: Keyword Matching
    console.log('Phase 1: Keyword matching...');
    const keywordResults = keywordMatcher.analyze(jobDescription, cvText);
    console.log('Keyword score:', keywordResults.score);

    // Phase 2: AI Analysis
    console.log('Phase 2: AI analysis...');
    const aiResults = await claudeAnalyzer.analyze(jobDescription, cvText);
    console.log('AI score:', aiResults.overallScore);

    // Calculate final score
    console.log('Calculating final score...');
    const finalResults = scoreCalculator.calculate(keywordResults, aiResults);

    // Generate A/B comparison
    const abComparison = scoreCalculator.generateABComparison(keywordResults, aiResults);

    console.log('Analysis complete!');
    console.log('Final score:', finalResults.finalScore);

    res.json({
      success: true,
      interviewChance: finalResults.finalScore,
      recommendation: finalResults.recommendation,
      breakdown: finalResults.breakdown,
      aspects: finalResults.aspects,
      strengths: finalResults.strengths,
      weaknesses: finalResults.weaknesses,
      summary: finalResults.summary,
      detailedAssessment: finalResults.detailedAssessment,
      abTesting: abComparison,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * File upload endpoint - accepts CV and JD files
 * POST /analyze-files
 * FormData:
 *   - cvFile: PDF/DOCX/TXT file
 *   - jdFile: PDF/DOCX/TXT file (optional)
 *   - jdText: string (optional, if jdFile not provided)
 */
app.post('/analyze-files', upload.fields([
  { name: 'cvFile', maxCount: 1 },
  { name: 'jdFile', maxCount: 1 }
]), async (req, res) => {
  let cvFilePath = null;
  let jdFilePath = null;

  try {
    // Get uploaded files
    const cvFile = req.files?.cvFile?.[0];
    const jdFile = req.files?.jdFile?.[0];
    const jdText = req.body?.jdText;

    // Validation
    if (!cvFile) {
      return res.status(400).json({
        success: false,
        error: 'CV file is required'
      });
    }

    if (!jdFile && !jdText) {
      return res.status(400).json({
        success: false,
        error: 'Either JD file or JD text is required'
      });
    }

    cvFilePath = cvFile.path;

    console.log('Extracting text from CV...');
    const cvText = await textExtractor.extractFromFile(cvFilePath);

    let jobDescription;
    if (jdFile) {
      jdFilePath = jdFile.path;
      console.log('Extracting text from JD file...');
      jobDescription = await textExtractor.extractFromFile(jdFilePath);
    } else {
      jobDescription = jdText;
    }

    // Now analyze with extracted text
    console.log('Starting analysis...');

    // Phase 1: Keyword Matching
    const keywordResults = keywordMatcher.analyze(jobDescription, cvText);

    // Phase 2: AI Analysis
    const aiResults = await claudeAnalyzer.analyze(jobDescription, cvText);

    // Calculate final score
    const finalResults = scoreCalculator.calculate(keywordResults, aiResults);

    // Generate A/B comparison
    const abComparison = scoreCalculator.generateABComparison(keywordResults, aiResults);

    console.log('Analysis complete!');

    res.json({
      success: true,
      interviewChance: finalResults.finalScore,
      recommendation: finalResults.recommendation,
      breakdown: finalResults.breakdown,
      aspects: finalResults.aspects,
      strengths: finalResults.strengths,
      weaknesses: finalResults.weaknesses,
      summary: finalResults.summary,
      detailedAssessment: finalResults.detailedAssessment,
      abTesting: abComparison,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('File analysis error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  } finally {
    // Clean up uploaded files
    if (cvFilePath) {
      try {
        await fs.unlink(cvFilePath);
      } catch (err) {
        console.error('Failed to delete CV file:', err);
      }
    }
    if (jdFilePath) {
      try {
        await fs.unlink(jdFilePath);
      } catch (err) {
        console.error('Failed to delete JD file:', err);
      }
    }
  }
});

/**
 * Get current configuration weights
 */
app.get('/config', (req, res) => {
  const weights = require('./config/weights.config');
  res.json({
    success: true,
    config: weights
  });
});

/**
 * Keyword-only analysis (for A/B testing)
 */
app.post('/analyze-keywords-only', async (req, res) => {
  try {
    const { jobDescription, cvText } = req.body;

    if (!jobDescription || !cvText) {
      return res.status(400).json({
        success: false,
        error: 'Both jobDescription and cvText are required'
      });
    }

    const results = keywordMatcher.analyze(jobDescription, cvText);

    res.json({
      success: true,
      method: 'Keyword Matching Only',
      score: results.score,
      results
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * AI-only analysis (for A/B testing)
 */
app.post('/analyze-ai-only', async (req, res) => {
  try {
    const { jobDescription, cvText } = req.body;

    if (!jobDescription || !cvText) {
      return res.status(400).json({
        success: false,
        error: 'Both jobDescription and cvText are required'
      });
    }

    const results = await claudeAnalyzer.analyze(jobDescription, cvText);

    res.json({
      success: true,
      method: 'AI Analysis Only',
      score: results.overallScore,
      results
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Optimize CV endpoint
 * POST /optimize-cv
 */
app.post('/optimize-cv', upload.fields([
  { name: 'cvFile', maxCount: 1 }
]), async (req, res) => {
  let cvFilePath = null;

  try {
    const cvFile = req.files?.cvFile?.[0];
    const { jdText, optimizationLevel, analysisResults } = req.body;

    if (!cvFile || !jdText || !analysisResults) {
      return res.status(400).json({
        success: false,
        error: 'CV file, job description, and analysis results are required'
      });
    }

    cvFilePath = cvFile.path;

    console.log('Extracting text from CV for optimization...');
    const cvText = await textExtractor.extractFromFile(cvFilePath);

    console.log('Optimizing CV...');
    const cvOptimizer = require('./services/cvOptimizer');
    const parsedResults = JSON.parse(analysisResults);

    const optimizedData = await cvOptimizer.optimizeCV(
      cvText,
      jdText,
      parsedResults,
      optimizationLevel || 'honest'
    );

    console.log('CV optimization complete!');

    res.json({
      success: true,
      ...optimizedData
    });

  } catch (error) {
    console.error('CV optimization error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  } finally {
    if (cvFilePath) {
      try {
        await fs.unlink(cvFilePath);
      } catch (err) {
        console.error('Failed to delete CV file:', err);
      }
    }
  }
});

/**
 * Generate PDF endpoint
 * POST /generate-pdf
 */
app.post('/generate-pdf', async (req, res) => {
  try {
    const { optimizedCV } = req.body;

    if (!optimizedCV) {
      return res.status(400).json({
        success: false,
        error: 'Optimized CV data is required'
      });
    }

    console.log('Generating PDF...');
    const pdfGenerator = require('./services/pdfGenerator');

    // Generate PDF to temporary file
    const tempPath = path.join(__dirname, 'uploads', `cv_${Date.now()}.pdf`);
    await pdfGenerator.generatePDF(optimizedCV, tempPath);

    // Send PDF as download
    res.download(tempPath, 'Optimized_CV.pdf', (err) => {
      // Clean up temp file
      fs.unlink(tempPath, (unlinkErr) => {
        if (unlinkErr) console.error('Failed to delete temp PDF:', unlinkErr);
      });

      if (err) {
        console.error('PDF download error:', err);
      }
    });

  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: error.message || 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log('===========================================');
  console.log('🚀 CV Matcher API Server Started');
  console.log('===========================================');
  console.log(`Port: ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Time: ${new Date().toISOString()}`);
  console.log('');
  console.log('Available endpoints:');
  console.log('  GET  /health              - Health check');
  console.log('  GET  /test-claude         - Test Claude API');
  console.log('  GET  /config              - View configuration');
  console.log('  POST /analyze             - Analyze CV (text)');
  console.log('  POST /analyze-files       - Analyze CV (files)');
  console.log('  POST /analyze-keywords-only - Keyword analysis only');
  console.log('  POST /analyze-ai-only     - AI analysis only');
  console.log('===========================================');
});

module.exports = app;