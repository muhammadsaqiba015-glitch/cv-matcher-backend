#!/usr/bin/env node

/**
 * Simple Interactive CV Matcher
 * 
 * Just run: node simple.js
 * 
 * It will ask you for:
 * 1. Path to your CV file (PDF/DOCX/TXT)
 * 2. Job description (paste it)
 * 3. Then analyze and show results!
 */

require('dotenv').config();
const readline = require('readline');
const path = require('path');
const textExtractor = require('./utils/textExtractor');
const keywordMatcher = require('./services/keywordMatcher');
const claudeAnalyzer = require('./services/claudeAnalyzer');
const scoreCalculator = require('./services/scoreCalculator');
const cvOptimizer = require('./services/cvOptimizer');
const pdfGenerator = require('./services/pdfGenerator');

// Create readline interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Helper function to ask questions
function ask(question) {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer);
        });
    });
}

// Helper function to read multiline input
function askMultiline(question) {
    return new Promise((resolve) => {
        console.log(question);
        console.log('(Paste your text, then press Enter twice when done)\n');

        let lines = [];
        let emptyLineCount = 0;

        const readLine = () => {
            rl.question('', (line) => {
                if (line.trim() === '') {
                    emptyLineCount++;
                    if (emptyLineCount >= 2) {
                        resolve(lines.join('\n'));
                        return;
                    }
                } else {
                    emptyLineCount = 0;
                }
                lines.push(line);
                readLine();
            });
        };

        readLine();
    });
}

// Main function
async function main() {
    try {
        console.clear();
        console.log('╔════════════════════════════════════════════════════════════╗');
        console.log('║                                                            ║');
        console.log('║              🎯 CV MATCHER - SIMPLE MODE 🎯                ║');
        console.log('║                                                            ║');
        console.log('║        Upload CV + Paste JD = Get Interview Chances       ║');
        console.log('║                                                            ║');
        console.log('╚════════════════════════════════════════════════════════════╝');
        console.log('\n');

        // Check API key
        if (!process.env.ANTHROPIC_API_KEY) {
            console.log('❌ ERROR: Claude API key not found!');
            console.log('');
            console.log('Please add your API key to the .env file:');
            console.log('ANTHROPIC_API_KEY=sk-ant-your-key-here');
            console.log('');
            rl.close();
            process.exit(1);
        }

        // Step 1: Get CV file path
        console.log('📄 STEP 1: Your CV File');
        console.log('────────────────────────────────────────────────────────────');
        const cvPath = await ask('Enter the full path to your CV file (PDF/DOCX/TXT): ');
        console.log('');

        if (!cvPath || cvPath.trim() === '') {
            console.log('❌ No file path provided. Exiting...');
            rl.close();
            process.exit(1);
        }

        // Extract text from CV
        console.log('📖 Reading your CV...');
        let cvText;
        try {
            cvText = await textExtractor.extractFromFile(cvPath.trim());
            console.log(`✅ CV loaded! (${cvText.length} characters)\n`);
        } catch (error) {
            console.log(`❌ Error reading CV: ${error.message}`);
            console.log('Make sure the file path is correct and the file exists.\n');
            rl.close();
            process.exit(1);
        }

        // Step 2: Get Job Description
        console.log('💼 STEP 2: Job Description');
        console.log('────────────────────────────────────────────────────────────');
        const jdText = await askMultiline('Paste the complete job description below:');
        console.log('');

        if (!jdText || jdText.trim().length < 50) {
            console.log('❌ Job description is too short. Please provide more details.');
            rl.close();
            process.exit(1);
        }

        console.log(`✅ Job description received! (${jdText.length} characters)\n`);

        // Step 3: Analyze
        console.log('🔍 STEP 3: Analysis in Progress');
        console.log('════════════════════════════════════════════════════════════');
        console.log('⏳ Phase 1: Keyword matching...');

        const keywordResults = keywordMatcher.analyze(jdText, cvText);
        console.log(`   ✅ Keyword Score: ${keywordResults.score}%`);

        console.log('⏳ Phase 2: AI deep analysis (this takes 15-20 seconds)...');

        const aiResults = await claudeAnalyzer.analyze(jdText, cvText);
        console.log(`   ✅ AI Score: ${aiResults.overallScore}%`);

        console.log('⏳ Calculating final results...');
        const finalResults = scoreCalculator.calculate(keywordResults, aiResults);
        console.log('   ✅ Analysis complete!\n');

        // Step 4: Display Results
        console.log('');
        console.log('╔════════════════════════════════════════════════════════════╗');
        console.log('║                     📊 RESULTS                             ║');
        console.log('╚════════════════════════════════════════════════════════════╝');
        console.log('');

        // Main Score
        console.log('🎯 INTERVIEW CHANCE');
        console.log('────────────────────────────────────────────────────────────');
        console.log(`   ${finalResults.finalScore}% - ${finalResults.recommendation.level}`);
        console.log(`   ${finalResults.recommendation.message}`);
        console.log('');

        // Breakdown
        console.log('📈 SCORE BREAKDOWN');
        console.log('────────────────────────────────────────────────────────────');
        console.log(`   Keyword Matching: ${finalResults.breakdown.keywordScore}% (weight: ${finalResults.breakdown.weights.keyword * 100}%)`);
        console.log(`   AI Analysis:      ${finalResults.breakdown.aiScore}% (weight: ${finalResults.breakdown.weights.ai * 100}%)`);
        console.log('');

        // Detailed Aspects
        console.log('🔍 DETAILED ANALYSIS');
        console.log('────────────────────────────────────────────────────────────');
        console.log(`   Skills Match:      ${finalResults.aspects.skillsMatch.score}%`);
        console.log(`   Experience:        ${finalResults.aspects.experienceQuality.score}%`);
        console.log(`   Education:         ${finalResults.aspects.educationFit.score}%`);
        console.log(`   Career Growth:     ${finalResults.aspects.careerGrowth.score}%`);
        console.log('');

        // Strengths
        console.log('💪 STRENGTHS');
        console.log('────────────────────────────────────────────────────────────');
        if (finalResults.strengths.length > 0) {
            finalResults.strengths.slice(0, 5).forEach((strength, i) => {
                console.log(`   ${i + 1}. ${strength}`);
            });
        } else {
            console.log('   No major strengths identified');
        }
        console.log('');

        // Weaknesses
        console.log('⚠️  WEAKNESSES');
        console.log('────────────────────────────────────────────────────────────');
        if (finalResults.weaknesses.length > 0) {
            finalResults.weaknesses.slice(0, 5).forEach((weakness, i) => {
                console.log(`   ${i + 1}. ${weakness}`);
            });
        } else {
            console.log('   No major weaknesses identified');
        }
        console.log('');

        // Summary
        console.log('📝 AI SUMMARY');
        console.log('────────────────────────────────────────────────────────────');
        console.log(`   ${finalResults.summary}`);
        console.log('');

        console.log('════════════════════════════════════════════════════════════');
        console.log('');

        // Ask if they want an optimized CV
        const wantOptimized = await ask('Would you like an optimized CV for this job? (yes/no): ');

        if (wantOptimized.toLowerCase().startsWith('y')) {
            console.log('');
            console.log('🎯 CV OPTIMIZATION');
            console.log('════════════════════════════════════════════════════════════');
            console.log('');
            console.log('Choose optimization level:');
            console.log('  1. Honest - Reword existing experience, no exaggeration');
            console.log('  2. Aggressive - Emphasize heavily, add related keywords liberally');
            console.log('');

            const levelChoice = await ask('Enter 1 or 2: ');
            const optimizationLevel = levelChoice.trim() === '2' ? 'aggressive' : 'honest';

            console.log('');
            console.log(`⏳ Optimizing CV (${optimizationLevel} mode)...`);
            console.log('   This may take 20-30 seconds...');
            console.log('');

            try {
                const optimizedData = await cvOptimizer.optimizeCV(
                    cvText,
                    jdText,
                    finalResults,
                    optimizationLevel
                );

                console.log('✅ CV Optimized!\n');

                // Show changes summary
                console.log('📝 CHANGES MADE:');
                console.log('────────────────────────────────────────────────────────────');
                if (optimizedData.changesSummary.addedKeywords.length > 0) {
                    console.log(`   ✅ Added keywords: ${optimizedData.changesSummary.addedKeywords.join(', ')}`);
                }
                if (optimizedData.changesSummary.emphasizedSkills.length > 0) {
                    console.log(`   ✅ Emphasized skills: ${optimizedData.changesSummary.emphasizedSkills.join(', ')}`);
                }
                if (optimizedData.changesSummary.reorderedExperience) {
                    console.log('   ✅ Reordered experience (most relevant first)');
                }
                if (optimizedData.changesSummary.optimizedSummary) {
                    console.log('   ✅ Optimized professional summary');
                }
                console.log(`   Total changes: ${optimizedData.changesSummary.totalChanges}`);
                console.log('');

                // Show preview
                console.log('');
                console.log('╔════════════════════════════════════════════════════════════╗');
                console.log('║                  📄 OPTIMIZED CV PREVIEW                   ║');
                console.log('╚════════════════════════════════════════════════════════════╝');
                console.log('');

                const previewText = cvOptimizer.formatAsText(optimizedData);
                console.log(previewText);

                console.log('════════════════════════════════════════════════════════════');
                console.log('');

                // Ask if they want to generate PDF
                const generatePDF = await ask('Generate PDF with this optimized CV? (yes/no): ');

                if (generatePDF.toLowerCase().startsWith('y')) {
                    console.log('');

                    // Suggest filename
                    const suggestedName = pdfGenerator.getSuggestedFilename(optimizedData);
                    console.log(`Suggested filename: ${suggestedName}`);
                    console.log('');

                    // Ask for save location
                    const savePath = await ask('Enter full path where you want to save the PDF\n(or just press Enter to save in current directory): ');

                    let finalPath;
                    if (savePath.trim() === '') {
                        finalPath = path.join(process.cwd(), suggestedName);
                    } else {
                        // Check if path is a directory or includes filename
                        const cleanPath = savePath.replace(/['"]/g, '').trim();
                        if (cleanPath.endsWith('.pdf')) {
                            finalPath = cleanPath;
                        } else {
                            finalPath = path.join(cleanPath, suggestedName);
                        }
                    }

                    console.log('');
                    console.log('⏳ Generating PDF...');

                    try {
                        await pdfGenerator.generatePDF(optimizedData, finalPath);

                        console.log('');
                        console.log('════════════════════════════════════════════════════════════');
                        console.log('');
                        console.log('✅ SUCCESS! Your optimized CV has been generated!');
                        console.log('');
                        console.log(`📁 Saved to: ${finalPath}`);
                        console.log('');
                        console.log('════════════════════════════════════════════════════════════');
                        console.log('');

                    } catch (error) {
                        console.log('');
                        console.log(`❌ Error generating PDF: ${error.message}`);
                        console.log('');
                    }
                }

            } catch (error) {
                console.log('');
                console.log(`❌ Error optimizing CV: ${error.message}`);
                console.log('');
            }
        }

        console.log('');

        // Ask if they want to analyze another CV
        const again = await ask('Would you like to analyze another CV? (yes/no): ');

        if (again.toLowerCase().startsWith('y')) {
            console.log('');
            rl.close();
            // Restart the script
            main();
        } else {
            console.log('');
            console.log('✅ Thank you for using CV Matcher! Goodbye! 👋');
            console.log('');
            rl.close();
        }

    } catch (error) {
        console.error('');
        console.error('❌ ERROR:', error.message);
        console.error('');
        rl.close();
        process.exit(1);
    }
}

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
    console.log('\n\n👋 Goodbye!\n');
    rl.close();
    process.exit(0);
});

// Run the main function
main();