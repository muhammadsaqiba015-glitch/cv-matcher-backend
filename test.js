/**
 * Quick Test Script for CV Matcher
 * 
 * Run this after starting the server to test the system
 * Usage: node test.js
 */

const testData = {
  jobDescription: `
Senior Full-Stack Developer - Markaz
  
We are seeking a talented Senior Full-Stack Developer to join our growing team at Markaz, 
a leading marketplace platform company.

Required Skills:
- 5+ years of professional software development experience
- Strong proficiency in React.js and modern frontend frameworks
- Expert knowledge of Node.js and Express
- Experience with SQL and NoSQL databases (PostgreSQL, MongoDB)
- Proficiency with cloud platforms (AWS, GCP, or Azure)
- Strong understanding of Docker and containerization
- Experience with CI/CD pipelines and DevOps practices
- Excellent problem-solving and communication skills

Preferred Skills:
- Experience with Supabase or Firebase
- Knowledge of React Native for mobile development
- Familiarity with Kubernetes
- Experience with Google Apps Script
- Background in e-commerce or marketplace platforms

Responsibilities:
- Design and develop scalable web applications
- Lead technical discussions and mentor junior developers
- Collaborate with product and design teams
- Optimize application performance and user experience
- Write clean, maintainable, and well-tested code

Education:
- Bachelor's degree in Computer Science or related field (or equivalent experience)

We offer:
- Competitive salary and benefits
- Remote work flexibility
- Career growth opportunities
- Cutting-edge tech stack
  `,

  goodCV: `
MAR
Full-Stack Software Engineer | Marketplace Technology Specialist

CONTACT
Email: mar@example.com
Phone: +92-XXX-XXXXXXX
Location: Islamabad, Pakistan

PROFESSIONAL SUMMARY
Results-driven Full-Stack Developer with 6+ years of experience building scalable 
web applications for e-commerce and marketplace platforms. Expertise in React, 
Node.js, and cloud technologies. Proven track record of delivering complex projects 
and mentoring development teams.

TECHNICAL SKILLS
Frontend: React.js, React Native, Flutter, JavaScript/TypeScript, HTML5, CSS3, Tailwind
Backend: Node.js, Express.js, Laravel, PHP, Python
Databases: PostgreSQL, MongoDB, MySQL, Supabase, Redis
Cloud & DevOps: AWS, Docker, Google Cloud, Git, CI/CD
Tools & Platforms: Google Apps Script, WhatsApp Business API, Mattermost

WORK EXPERIENCE

Senior Full-Stack Developer | Markaz (2020 - Present)
- Architected and developed multiple microservices for marketplace platform serving 100K+ users
- Built comprehensive WhatsApp Business API integration system for customer notifications
- Developed delivery analytics dashboard using React with real-time data visualization
- Implemented reseller management systems with complex SQL queries for business intelligence
- Led team of 3 developers on critical projects, conducted code reviews and mentoring
- Optimized application performance reducing page load times by 40%
- Technologies: React, Node.js, Supabase, PostgreSQL, AWS, Docker

Full-Stack Developer | TechVenture (2018 - 2020)
- Developed responsive web applications using React and Laravel
- Built RESTful APIs serving mobile and web clients
- Implemented automated testing pipelines reducing bugs by 30%
- Collaborated with product teams on feature planning and execution
- Technologies: React, Laravel, MySQL, Vue.js

Junior Developer | StartupHub (2017 - 2018)
- Contributed to frontend development of client projects
- Learned and applied modern web development practices
- Participated in agile sprints and daily standups
- Technologies: JavaScript, React, Node.js

EDUCATION
Bachelor of Science in Computer Science
National University of Sciences and Technology (NUST), Pakistan
Graduated: 2017 | GPA: 3.7/4.0

PROJECTS & ACHIEVEMENTS
- Built EasyShip rider delivery app with WhatsApp integration and offline capability
- Developed Markaz Academy educational platform with responsive UI/UX
- Created automated invoice generation system using Google Apps Script
- Implemented helpdesk system with real-time chat and analytics
- Open source contributor to React ecosystem

CERTIFICATIONS
- AWS Certified Developer - Associate
- React Advanced Patterns - Udemy

SOFT SKILLS
Strong problem-solving abilities, excellent communication, team leadership, 
agile methodology, technical documentation, code review expertise
  `,

  badCV: `
John Smith
Web Developer

Email: john@email.com
Phone: 123-456-7890

About Me:
I am a web developer who likes to code. I have done some projects and I am 
looking for a new job.

Skills:
- HTML
- CSS
- Some JavaScript
- WordPress
- Photoshop

Experience:

Freelancer (2022-2023)
Made some websites for clients. Used WordPress mostly.

Web Designer at Local Company (2021-2022)
Designed websites and did some coding. Mostly changed colors and text.

Education:
High school diploma
Took some online courses

Hobbies:
Gaming, music, watching movies
  `
};

async function runTests() {
  const baseURL = 'http://localhost:3000';
  
  console.log('🧪 Starting CV Matcher Tests...\n');
  
  // Test 1: Health check
  console.log('Test 1: Health Check');
  try {
    const response = await fetch(`${baseURL}/health`);
    const data = await response.json();
    console.log('✅ Server is running');
    console.log('   Status:', data.status, '\n');
  } catch (error) {
    console.log('❌ Server is not running. Please start it first with: npm start\n');
    process.exit(1);
  }
  
  // Test 2: Claude connection
  console.log('Test 2: Claude API Connection');
  try {
    const response = await fetch(`${baseURL}/test-claude`);
    const data = await response.json();
    if (data.success) {
      console.log('✅ Claude API connected successfully\n');
    } else {
      console.log('❌ Claude API connection failed:', data.error, '\n');
    }
  } catch (error) {
    console.log('❌ Claude API test failed:', error.message, '\n');
  }
  
  // Test 3: Analyze good CV
  console.log('Test 3: Analyzing GOOD CV (should score high)');
  console.log('This will take 10-20 seconds...');
  try {
    const response = await fetch(`${baseURL}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobDescription: testData.jobDescription,
        cvText: testData.goodCV
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Analysis completed');
      console.log(`   Interview Chance: ${data.interviewChance}%`);
      console.log(`   Recommendation: ${data.recommendation.level} - ${data.recommendation.message}`);
      console.log(`   Keyword Score: ${data.breakdown.keywordScore}`);
      console.log(`   AI Score: ${data.breakdown.aiScore}`);
      console.log('\n   Top 3 Strengths:');
      data.strengths.slice(0, 3).forEach((s, i) => console.log(`   ${i + 1}. ${s}`));
      console.log('\n   Top 3 Weaknesses:');
      data.weaknesses.slice(0, 3).forEach((w, i) => console.log(`   ${i + 1}. ${w}`));
      console.log('');
    } else {
      console.log('❌ Analysis failed:', data.error, '\n');
    }
  } catch (error) {
    console.log('❌ Test failed:', error.message, '\n');
  }
  
  // Test 4: Analyze bad CV
  console.log('Test 4: Analyzing BAD CV (should score low)');
  console.log('This will take 10-20 seconds...');
  try {
    const response = await fetch(`${baseURL}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobDescription: testData.jobDescription,
        cvText: testData.badCV
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      console.log('✅ Analysis completed');
      console.log(`   Interview Chance: ${data.interviewChance}%`);
      console.log(`   Recommendation: ${data.recommendation.level} - ${data.recommendation.message}`);
      console.log(`   Keyword Score: ${data.breakdown.keywordScore}`);
      console.log(`   AI Score: ${data.breakdown.aiScore}`);
      console.log('\n   Top 3 Strengths:');
      data.strengths.slice(0, 3).forEach((s, i) => console.log(`   ${i + 1}. ${s}`));
      console.log('\n   Top 3 Weaknesses:');
      data.weaknesses.slice(0, 3).forEach((w, i) => console.log(`   ${i + 1}. ${w}`));
      console.log('');
    } else {
      console.log('❌ Analysis failed:', data.error, '\n');
    }
  } catch (error) {
    console.log('❌ Test failed:', error.message, '\n');
  }
  
  console.log('🎉 All tests completed!\n');
  console.log('Next steps:');
  console.log('1. Try your own CV and job description');
  console.log('2. Adjust weights in config/weights.config.js');
  console.log('3. Test with file uploads using Postman');
  console.log('4. Compare A/B testing results\n');
}

// Run tests
runTests().catch(console.error);
