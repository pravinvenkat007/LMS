import express from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent telemetry headers
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Simple JSON File DB Path
const DB_FILE = path.join(process.cwd(), 'db_store.json');

// Interface for DB Structure
interface DBStore {
  courses: any[];
  progress: { [userEmail: string]: { [courseId: string]: any } };
  certificates: any[];
  userProfiles: { [userEmail: string]: { name: string; email: string; avatar?: string } };
}

// Initial Seed Courses
const SEED_COURSES = [
  {
    id: "course-webdev-1",
    title: "Full-Stack Web Development Masterclass",
    description: "Learn HTML5, CSS3, modern Tailwind design, TypeScript, Express APIs, and scalable backend architecture from scratch. Perfect for aspiring software developers.",
    category: "Web Development",
    difficulty: "Beginner",
    imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80",
    price: 0,
    isPremium: false,
    instructor: "Sarah Jenkins, Lead Systems Engineer",
    rating: 4.8,
    duration: "4h 30m",
    enrollments: 12450,
    published: true,
    chapters: [
      {
        id: "ch-1",
        title: "Introduction to Frontend Architecture",
        description: "Set up your environment, master semantic HTML5, and understand how the browser renders pages.",
        lessons: [
          {
            id: "les-1",
            title: "Semantic HTML5 & Visual Accessibility",
            description: "Understand page layouts, aria tags, and modern semantic elements that make your websites standard-compliant and accessible.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
            duration: "10:15"
          },
          {
            id: "les-2",
            title: "Modern Styling with Tailwind CSS",
            description: "Learn how utility-first CSS speed up UI creation. We cover responsive grids, flexbox, and dynamic state styling.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            duration: "15:40"
          }
        ]
      },
      {
        id: "ch-2",
        title: "REST APIs with Node.js and Express",
        description: "Build rapid servers, handle client-side payloads, set up routing middleware, and handle JSON databases.",
        lessons: [
          {
            id: "les-3",
            title: "Express Server Setup & Route Handlers",
            description: "Build an API router from scratch and handle custom parameters, request queries, and JSON responses.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
            duration: "18:22"
          }
        ]
      }
    ],
    quiz: {
      id: "quiz-webdev-1",
      courseId: "course-webdev-1",
      title: "Full-Stack Dev Final Certification Quiz",
      questions: [
        {
          id: "q-webdev-1",
          text: "Which of the following is a semantic HTML5 element?",
          options: ["<section>", "<div>", "<span>", "<font>"],
          correctAnswerIndex: 0,
          explanation: "<section> is a modern semantic HTML5 tag, unlike <div> or <span> which are generic block/inline layout containers."
        },
        {
          id: "q-webdev-2",
          text: "How does Express handle routes that need to parse JSON body payloads?",
          options: ["By default without middleware", "Using express.json() middleware", "Using query parameters", "By writing custom raw buffer parsers"],
          correctAnswerIndex: 1,
          explanation: "In modern Express, app.use(express.json()) is the standard middleware used to parse incoming request body JSON streams."
        },
        {
          id: "q-webdev-3",
          text: "What does the Tailwind class 'md:flex-row' do?",
          options: ["Sets a flex layout to row direction on mobile screens only", "Applies column direction on medium screens", "Switches the flex direction to row on screens 768px (medium) and larger", "Forces grid layout on tablet devices"],
          correctAnswerIndex: 2,
          explanation: "Tailwind's md: prefix means 'at screen size medium and larger'. So md:flex-row sets flex-direction: row starting from 768px."
        }
      ]
    }
  },
  {
    id: "course-ai-1",
    title: "Generative AI Foundations & Gemini API Integration",
    description: "Dive deep into LLMs, prompt engineering, system instructions, temperature configurations, structured JSON schemas, and implementing Gemini 3.5 in full-stack applications.",
    category: "Artificial Intelligence & ML",
    difficulty: "Advanced",
    imageUrl: "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80",
    price: 49.99,
    isPremium: true,
    instructor: "Dr. Alexander Chen, AI Researcher",
    rating: 4.9,
    duration: "3h 45m",
    enrollments: 8320,
    published: true,
    chapters: [
      {
        id: "ch-ai-1",
        title: "Introduction to Foundation Models",
        description: "Learn about weights, parameters, context windows, and how model scales determine reasoning capabilities.",
        lessons: [
          {
            id: "les-ai-1",
            title: "Anatomy of Large Language Models",
            description: "An overview of transformers, tokenization, embeddings, and how Gemini processes multi-modal feeds.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
            duration: "14:50"
          },
          {
            id: "les-ai-2",
            title: "Prompt Engineering & Few-Shot Guidance",
            description: "Best practices to draft prompts, control response styles, enforce parameters, and guide Gemini with examples.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
            duration: "11:15"
          }
        ]
      },
      {
        id: "ch-ai-2",
        title: "Integrating the New @google/genai SDK",
        description: "Master the TypeScript API, JSON Schema declarations, tool grounding, and streaming responses securely.",
        lessons: [
          {
            id: "les-ai-3",
            title: "Structured Output schema using Type.OBJECT",
            description: "Learn to declare schemas for exact outputs, validating structured responses from Gemini models directly.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
            duration: "16:42"
          }
        ]
      }
    ],
    quiz: {
      id: "quiz-ai-1",
      courseId: "course-ai-1",
      title: "Generative AI Professional Quiz",
      questions: [
        {
          id: "q-ai-1",
          text: "Which of these is the correct way to initialize the GoogleGenAI client?",
          options: [
            "const ai = new GoogleGenerativeAI(apiKey)",
            "const ai = new GoogleGenAI({ apiKey })",
            "const ai = google.getGenerativeModel()",
            "const ai = new GoogleGenAI(apiKey)"
          ],
          correctAnswerIndex: 1,
          explanation: "The correct, modern SDK (@google/genai) requires instantiating GoogleGenAI with a named configuration object containing the apiKey."
        },
        {
          id: "q-ai-2",
          text: "What does configuring a 'responseSchema' with 'Type.OBJECT' guarantee?",
          options: [
            "The model response will return a parsed Javascript file",
            "The model output is constrained to a strictly formed JSON string matching the defined schema structure",
            "The model will generate an image object",
            "It speeds up output token streaming by 50%"
          ],
          correctAnswerIndex: 1,
          explanation: "Declaring a responseSchema with Type.OBJECT constrains Gemini's generation token probabilities to only form valid JSON matching that exact schema."
        },
        {
          id: "q-ai-3",
          text: "Where should Gemini API calls always reside in production full-stack apps?",
          options: [
            "In client-side React hooks for fast page rendering",
            "In WebWorkers inside the browser sandbox",
            "Behind secure server-side API endpoints, never exposing API keys to the browser",
            "Directly inside local storage modules"
          ],
          correctAnswerIndex: 2,
          explanation: "API keys must never be exposed to the client browser. All GenAI SDK code should run server-side, proxied by secure server endpoints."
        }
      ]
    }
  },
  {
    id: "course-design-1",
    title: "Mastering UI/UX & Creative Typography",
    description: "Learn the rules of professional aesthetics. Design layouts with perfect negative space, pick highly intentional font pairings, and master the emotional impact of brand styles.",
    category: "UI/UX & Creative Design",
    difficulty: "Beginner",
    imageUrl: "https://images.unsplash.com/photo-1561070791-26c113006238?auto=format&fit=crop&w=800&q=80",
    price: 29.99,
    isPremium: true,
    instructor: "Elena Rostova, Principal Product Designer",
    rating: 4.7,
    duration: "2h 50m",
    enrollments: 4120,
    published: true,
    chapters: [
      {
        id: "ch-design-1",
        title: "Visual Polish & Layout Rhythms",
        description: "How to avoid looking generic. Grid alignments, padding hierarchy, and the power of white space.",
        lessons: [
          {
            id: "les-design-1",
            title: "Rule of Golden Offsets and Margins",
            description: "An interactive dive into balancing elements on a grid, controlling eye tracking, and crafting structural balance.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
            duration: "13:10"
          },
          {
            id: "les-design-2",
            title: "Selecting Fonts with Expressive Intent",
            description: "How to pair modern grotesque display fonts with mono or editorial serif body copy for ultimate balance.",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
            duration: "10:30"
          }
        ]
      }
    ],
    quiz: {
      id: "quiz-design-1",
      courseId: "course-design-1",
      title: "UI/UX Design Certification Quiz",
      questions: [
        {
          id: "q-design-1",
          text: "What visual effect occurs when identical margins and paddings are applied across every section of an interface?",
          options: [
            "It looks cohesive and highly tailored",
            "It can appear robotic, flat, and lack visual rhythm or hierarchy",
            "It maximizes cognitive conversion",
            "It guarantees WCAG AA accessibility compliance"
          ],
          correctAnswerIndex: 1,
          explanation: "Cohesive design requires intentional variation. Overusing identical grids or repetitive margins makes interfaces feel mechanical and lack expressive rhythm."
        },
        {
          id: "q-design-2",
          text: "When building a tech-forward visual brand, which typography strategy is most effective?",
          options: [
            "Using Comic Sans paired with times new roman",
            "Using a clean grotesque display font (e.g. Space Grotesk) paired with a technical mono typeface for metadata details",
            "Using standard Arial for absolutely everything",
            "Enforcing highly decorated floral fonts"
          ],
          correctAnswerIndex: 1,
          explanation: "Space Grotesk or Outfit displays paired with a fine Mono (like JetBrains Mono) create a highly functional, precise 'modern tech' vibe."
        }
      ]
    }
  }
];

// Helper to Load database
function readDB(): DBStore {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading database store. Resetting to seeded defaults:", error);
  }

  // Create default db
  const defaultDB: DBStore = {
    courses: SEED_COURSES,
    progress: {},
    certificates: [],
    userProfiles: {}
  };
  writeDB(defaultDB);
  return defaultDB;
}

// Helper to Write database
function writeDB(data: DBStore) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error("Error writing database store:", error);
  }
}

// Ensure database is initialized at startup
readDB();

// API ROUTES: Courses
app.get('/api/courses', (req, res) => {
  const db = readDB();
  res.json(db.courses);
});

app.get('/api/courses/:id', (req, res) => {
  const db = readDB();
  const course = db.courses.find(c => c.id === req.params.id);
  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }
  res.json(course);
});

// Create course
app.post('/api/courses', (req, res) => {
  const db = readDB();
  const { title, description, category, difficulty, isPremium, price, instructor, imageUrl, chapters, quiz } = req.body;
  
  if (!title || !description || !category || !difficulty) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Create unique id
  const courseId = "course-" + Math.random().toString(36).substr(2, 9);
  
  // Clean chapters and inject video placeholders if they are blank
  const cleanChapters = (chapters || []).map((ch: any, chIdx: number) => ({
    id: ch.id || `ch-${chIdx}-${Math.random().toString(36).substr(2, 5)}`,
    title: ch.title || `Chapter ${chIdx + 1}`,
    description: ch.description || '',
    lessons: (ch.lessons || []).map((les: any, lesIdx: number) => ({
      id: les.id || `les-${lesIdx}-${Math.random().toString(36).substr(2, 5)}`,
      title: les.title || `Lesson ${lesIdx + 1}`,
      description: les.description || '',
      videoUrl: les.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      duration: les.duration || "10:00"
    }))
  }));

  // Build Quiz
  const cleanQuiz = quiz ? {
    id: `quiz-${courseId}`,
    courseId: courseId,
    title: quiz.title || `${title} Verification Quiz`,
    questions: (quiz.questions || []).map((q: any, qIdx: number) => ({
      id: q.id || `q-${qIdx}-${Math.random().toString(36).substr(2, 5)}`,
      text: q.text || "Question text?",
      options: q.options && q.options.length > 0 ? q.options : ["Option A", "Option B", "Option C", "Option D"],
      correctAnswerIndex: typeof q.correctAnswerIndex === 'number' ? q.correctAnswerIndex : 0,
      explanation: q.explanation || "This is a brief explanation of the correct answer."
    }))
  } : undefined;

  // Calculate Course total duration
  let totalMinutes = 0;
  cleanChapters.forEach((ch: any) => {
    ch.lessons.forEach((les: any) => {
      const parts = les.duration.split(':');
      if (parts.length === 2) {
        totalMinutes += parseInt(parts[0], 10) || 0;
      }
    });
  });
  const durationStr = totalMinutes > 60 
    ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m` 
    : `${totalMinutes || 10}m`;

  const newCourse = {
    id: courseId,
    title,
    description,
    category,
    difficulty,
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    price: isPremium ? (parseFloat(price) || 19.99) : 0,
    isPremium: !!isPremium,
    instructor: instructor || "Expert Instructor",
    rating: 5.0,
    duration: durationStr,
    enrollments: 0,
    published: true,
    chapters: cleanChapters,
    quiz: cleanQuiz
  };

  db.courses.push(newCourse);
  writeDB(db);
  res.status(201).json(newCourse);
});

// Delete Course
app.delete('/api/courses/:id', (req, res) => {
  const db = readDB();
  const index = db.courses.findIndex(c => c.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Course not found" });
  }
  db.courses.splice(index, 1);
  writeDB(db);
  res.json({ success: true });
});

// Update profile / Setup user details
app.post('/api/user/profile', (req, res) => {
  const db = readDB();
  const { email, name, avatar } = req.body;
  if (!email || !name) {
    return res.status(400).json({ error: "Email and Name are required" });
  }
  db.userProfiles[email] = { email, name, avatar };
  writeDB(db);
  res.json(db.userProfiles[email]);
});

app.get('/api/user/profile/:email', (req, res) => {
  const db = readDB();
  const profile = db.userProfiles[req.params.email];
  if (!profile) {
    return res.json({ email: req.params.email, name: "Learner" });
  }
  res.json(profile);
});

// Enroll in Course
app.post('/api/courses/:id/enroll', (req, res) => {
  const db = readDB();
  const courseId = req.params.id;
  const userEmail = req.body.email || "guest@example.com";

  const course = db.courses.find(c => c.id === courseId);
  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  // Check if premium and unlocked
  if (course.isPremium) {
    // If not unlocked via checkout, require unlock
    const progress = db.progress[userEmail] || {};
    const courseProg = progress[courseId] || {};
    if (!courseProg.unlocked) {
      return res.status(402).json({ error: "This course is premium and requires purchase first." });
    }
  }

  if (!db.progress[userEmail]) {
    db.progress[userEmail] = {};
  }

  if (!db.progress[userEmail][courseId]) {
    db.progress[userEmail][courseId] = {
      courseId,
      enrolled: true,
      completedLessons: [],
      quizScore: null,
      passedQuiz: false
    };
  } else {
    db.progress[userEmail][courseId].enrolled = true;
  }

  // Increment enrollments count
  course.enrollments = (course.enrollments || 0) + 1;

  writeDB(db);
  res.json(db.progress[userEmail][courseId]);
});

// Get user progress for all courses
app.get('/api/user/progress', (req, res) => {
  const db = readDB();
  const userEmail = (req.query.email as string) || "guest@example.com";
  const progress = db.progress[userEmail] || {};
  res.json(progress);
});

// Complete Lesson
app.post('/api/courses/:id/lessons/:lessonId/complete', (req, res) => {
  const db = readDB();
  const { id: courseId, lessonId } = req.params;
  const { email: userEmail, completed } = req.body;
  const email = userEmail || "guest@example.com";

  if (!db.progress[email]) {
    db.progress[email] = {};
  }
  if (!db.progress[email][courseId]) {
    db.progress[email][courseId] = {
      courseId,
      enrolled: true,
      completedLessons: [],
      quizScore: null,
      passedQuiz: false
    };
  }

  const courseProg = db.progress[email][courseId];
  const index = courseProg.completedLessons.indexOf(lessonId);

  if (completed) {
    if (index === -1) {
      courseProg.completedLessons.push(lessonId);
    }
  } else {
    if (index !== -1) {
      courseProg.completedLessons.splice(index, 1);
    }
  }

  writeDB(db);
  res.json(courseProg);
});

// Submit Quiz & Generate Certificate
app.post('/api/courses/:id/quiz/submit', (req, res) => {
  const db = readDB();
  const courseId = req.params.id;
  const { email: userEmail, answers, userName } = req.body;
  const email = userEmail || "guest@example.com";
  const name = userName || db.userProfiles[email]?.name || "Graduate Learner";

  const course = db.courses.find(c => c.id === courseId);
  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  const quiz = course.quiz;
  if (!quiz) {
    return res.status(400).json({ error: "No quiz found for this course" });
  }

  // Calculate score
  let correctCount = 0;
  quiz.questions.forEach((q: any, idx: number) => {
    const userAnswer = answers[q.id];
    if (userAnswer === q.correctAnswerIndex) {
      correctCount++;
    }
  });

  const percentage = Math.round((correctCount / quiz.questions.length) * 100);
  const passed = percentage >= 80;

  if (!db.progress[email]) {
    db.progress[email] = {};
  }
  if (!db.progress[email][courseId]) {
    db.progress[email][courseId] = {
      courseId,
      enrolled: true,
      completedLessons: [],
      quizScore: null,
      passedQuiz: false
    };
  }

  const courseProg = db.progress[email][courseId];
  courseProg.quizScore = percentage;
  courseProg.passedQuiz = passed;

  let certificate = null;

  // Generate certificate if passed
  if (passed) {
    // Generate Serial Number
    const certId = "CERT-" + Math.floor(100000 + Math.random() * 900000);
    const serial = "LMS-" + courseId.toUpperCase() + "-" + Math.random().toString(36).substr(2, 6).toUpperCase();
    
    const newCert = {
      id: certId,
      userName: name,
      userEmail: email,
      courseId: course.id,
      courseTitle: course.title,
      issueDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      instructor: course.instructor,
      serialNumber: serial
    };

    db.certificates.push(newCert);
    courseProg.certificateId = certId;
    certificate = newCert;
  }

  writeDB(db);
  res.json({
    score: percentage,
    passed,
    correctCount,
    totalCount: quiz.questions.length,
    certificate
  });
});

// Get Certificate details
app.get('/api/certificates/:id', (req, res) => {
  const db = readDB();
  const cert = db.certificates.find(c => c.id === req.params.id);
  if (!cert) {
    return res.status(404).json({ error: "Certificate not found" });
  }
  res.json(cert);
});

// Payment Gateway Simulation
app.post('/api/payment/checkout', (req, res) => {
  const db = readDB();
  const { courseId, email: userEmail, cardNumber, cardExpiry, cardCvc, cardName, coupon } = req.body;
  const email = userEmail || "guest@example.com";

  const course = db.courses.find(c => c.id === courseId);
  if (!course) {
    return res.status(404).json({ error: "Course not found" });
  }

  // Validate fake card numbers (must look real)
  if (!cardNumber || cardNumber.replace(/\s/g, '').length < 15) {
    return res.status(400).json({ error: "Invalid Card Number. Please enter a valid 15 or 16 digit card number." });
  }
  if (!cardExpiry || !cardExpiry.includes('/')) {
    return res.status(400).json({ error: "Invalid Expiry Date (MM/YY)." });
  }
  if (!cardCvc || cardCvc.length < 3) {
    return res.status(400).json({ error: "Invalid CVC code." });
  }

  // Support a pre-configured coupon code for fun!
  let discount = 0;
  let finalPrice = course.price;
  if (coupon && coupon.toUpperCase() === "LEARN50") {
    discount = 0.5; // 50% off
    finalPrice = Math.round((course.price * 0.5) * 100) / 100;
  } else if (coupon && coupon.toUpperCase() === "FREEAI") {
    discount = 1.0; // 100% off
    finalPrice = 0;
  }

  // Simulate payment gateway API delay & authorization check
  setTimeout(() => {
    if (!db.progress[email]) {
      db.progress[email] = {};
    }
    
    // Unlock the premium course
    db.progress[email][courseId] = {
      courseId,
      enrolled: true,
      completedLessons: [],
      quizScore: null,
      passedQuiz: false,
      unlocked: true // Mark as unlocked!
    };

    writeDB(db);

    res.json({
      success: true,
      transactionId: "TXN-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      amountPaid: finalPrice,
      unlockedCourseId: courseId,
      receiptEmail: email,
      date: new Date().toISOString()
    });
  }, 1200); // realistic payment terminal simulation delay!
});

// API: Personalized Course Recommendations
app.post('/api/recommendations', async (req, res) => {
  const { interests, careerGoal, learningStyle, dailyTimeBudget, email: userEmail } = req.body;
  const email = userEmail || "guest@example.com";
  const db = readDB();

  // Gather current user's progress and quiz status for the prompt
  const progress = db.progress[email] || {};
  const completedCourses = [];
  const inProgressCourses = [];

  for (const c of db.courses) {
    const courseProg = progress[c.id];
    if (courseProg) {
      if (courseProg.passedQuiz) {
        completedCourses.push(c.title);
      } else if (courseProg.completedLessons.length > 0) {
        inProgressCourses.push(`${c.title} (${courseProg.completedLessons.length} lessons watched)`);
      }
    }
  }

  // Prepare metadata about our existing LMS courses
  const catalogCourses = db.courses.map(c => ({
    id: c.id,
    title: c.title,
    description: c.description,
    category: c.category,
    difficulty: c.difficulty,
    price: c.price,
    isPremium: c.isPremium
  }));

  const userProfileText = `
User Profile:
- Interests: ${interests.join(', ')}
- Career Goals: ${careerGoal}
- Learning Style: ${learningStyle}
- Daily Available Study Time: ${dailyTimeBudget} minutes
- Completed Courses in LMS: ${completedCourses.length > 0 ? completedCourses.join(', ') : 'None'}
- In-Progress Courses in LMS: ${inProgressCourses.length > 0 ? inProgressCourses.join(', ') : 'None'}

LMS Available Course Catalog:
${JSON.stringify(catalogCourses, null, 2)}
`;

  // Fallback if Gemini key is missing or invalid
  if (!ai) {
    console.warn("Gemini API Key is not configured. Returning static high-quality mock recommendations.");
    // Generate an intelligent mock recommendation matching their interest
    const matchedCourse = db.courses.find(c => 
      interests.some(interest => c.title.toLowerCase().includes(interest.toLowerCase()) || c.category.toLowerCase().includes(interest.toLowerCase()))
    ) || db.courses[0];

    const fallbackResponse = {
      recommendedCourseIds: [matchedCourse.id],
      personalizedTracks: [
        {
          title: `Career Accelerate: ${careerGoal || 'Tech Specialist'}`,
          description: `A customized learning path aligning your ${learningStyle} style with industry requirements.`,
          milestones: [
            `Enroll in and complete '${matchedCourse.title}'`,
            `Dedicate ${dailyTimeBudget || 30} minutes daily to study the quiz components`,
            "Complete a portfolio item showcasing HTML5 / LLM capabilities."
          ]
        }
      ],
      dailyGoals: [
        `Watch 1 lesson (${dailyTimeBudget || 30}m) in '${matchedCourse.title}'`,
        "Do 1 self-review practice quiz question"
      ],
      advisorNotes: "I have created a personalized learning path targeting your goal of becoming a " + (careerGoal || "Tech Specialist") + ". Enroll in our foundational tracks to begin your journey."
    };
    return res.json(fallbackResponse);
  }

  try {
    // Generate recommendation using Gemini 3.5 Flash
    const systemPrompt = `You are an expert AI Learning Advisor inside an advanced LMS.
Analyze the user's profile, career goals, available study time, and existing course completions.
Choose the best matching courses from the catalog (match by ID).
Design highly personalized, creative study tracks and clear daily actionable goals.
You MUST respond with a valid JSON object matching this schema exactly:
{
  "recommendedCourseIds": ["course-id-1", "course-id-2"],
  "personalizedTracks": [
    {
      "title": "Short title of path",
      "description": "Short explanation of why this path fits their style/goal",
      "milestones": ["Milestone 1", "Milestone 2"]
    }
  ],
  "dailyGoals": ["Goal 1 (duration/action)", "Goal 2 (duration/action)"],
  "advisorNotes": "Personalized message addressing the user by their goal, encouraging them, and explaining key tips."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userProfileText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedCourseIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of course IDs from the catalog that match the user's interests or goals."
            },
            personalizedTracks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  milestones: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["title", "description", "milestones"]
              }
            },
            dailyGoals: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            advisorNotes: {
              type: Type.STRING,
              description: "A highly motivating advice paragraph written by an elite educational coach."
            }
          },
          required: ["recommendedCourseIds", "personalizedTracks", "dailyGoals", "advisorNotes"]
        }
      }
    });

    const recommendation = JSON.parse(response.text || "{}");
    res.json(recommendation);
  } catch (err: any) {
    console.error("Gemini recommendation error:", err);
    res.status(500).json({ error: "Failed to generate personalized AI recommendations.", details: err.message });
  }
});


// Vite Dev / Prod Routing Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Support wildcard routing for single-page applications
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LMS Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
