export enum CourseCategory {
  WEB_DEV = "Web Development",
  DATA_SCIENCE = "Data Science",
  DESIGN = "UI/UX & Creative Design",
  MARKETING = "Digital Marketing",
  AI_ML = "Artificial Intelligence & ML",
  BUSINESS = "Business & Leadership"
}

export enum DifficultyLevel {
  BEGINNER = "Beginner",
  INTERMEDIATE = "Intermediate",
  ADVANCED = "Advanced"
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  videoUrl: string; // URL to streaming video
  duration: string; // e.g., "12:30"
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  questions: Question[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: CourseCategory;
  difficulty: DifficultyLevel;
  imageUrl: string;
  price: number; // 0 for free, >0 for premium
  isPremium: boolean;
  instructor: string;
  rating: number;
  duration: string; // e.g. "6h 45m"
  enrollments: number;
  published: boolean;
  chapters: Chapter[];
  quiz?: Quiz; // Course-level final quiz
}

export interface UserProgress {
  courseId: string;
  enrolled: boolean;
  completedLessons: string[]; // array of lessonIds
  quizScore: number | null; // score as a percentage (e.g. 85)
  passedQuiz: boolean;
  certificateId?: string;
  unlocked?: boolean;
}

export interface Certificate {
  id: string;
  userName: string;
  userEmail: string;
  courseId: string;
  courseTitle: string;
  issueDate: string;
  instructor: string;
  serialNumber: string; // elegant, official serial code
}

export interface RecommendationRequest {
  interests: string[];
  careerGoal: string;
  learningStyle: string; // "visual", "practical", "theoretical"
  dailyTimeBudget: number; // in minutes
}

export interface RecommendationResponse {
  recommendedCourseIds: string[];
  personalizedTracks: {
    title: string;
    description: string;
    milestones: string[];
  }[];
  dailyGoals: string[];
  advisorNotes: string;
}
