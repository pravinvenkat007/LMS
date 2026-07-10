import React from 'react';
import { Star, Clock, Users, ShieldAlert, Sparkles, Lock } from 'lucide-react';
import { Course, UserProgress } from '../types';

interface CourseCardProps {
  course: Course;
  progress?: UserProgress;
  onSelect: (course: Course) => void;
  onUnlockClick: (course: Course) => void;
}

export default function CourseCard({ course, progress, onSelect, onUnlockClick }: CourseCardProps) {
  const isEnrolled = !!progress?.enrolled;
  
  // Calculate completion percentage
  let completionPercent = 0;
  if (isEnrolled && progress) {
    const totalLessons = course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
    const completedLessons = progress.completedLessons.length;
    completionPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  }

  // Get category-specific styling
  const getCategoryStyles = (category: string) => {
    switch (category) {
      case 'Web Development':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Artificial Intelligence & ML':
        return 'bg-violet-50 text-violet-700 border-violet-100';
      case 'UI/UX & Creative Design':
        return 'bg-pink-50 text-pink-700 border-pink-100';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
  };

  // Get difficulty styling
  const getDifficultyStyles = (level: string) => {
    switch (level) {
      case 'Beginner':
        return 'bg-gray-50 text-gray-700 border-gray-100';
      case 'Intermediate':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      default:
        return 'bg-rose-50 text-rose-700 border-rose-100';
    }
  };

  // Check if course is locked
  const isLocked = course.isPremium && !progress?.unlocked;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-gray-100">
      
      {/* Course Image & Badges */}
      <div className="relative aspect-video w-full overflow-hidden bg-gray-50">
        <img 
          src={course.imageUrl} 
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        
        {/* Overlay badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider shadow-sm ${getCategoryStyles(course.category)}`}>
            {course.category}
          </span>
          <span className={`rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider shadow-sm ${getDifficultyStyles(course.difficulty)}`}>
            {course.difficulty}
          </span>
        </div>

        {/* Lock Overlay for Premium */}
        {isLocked && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/40 backdrop-blur-[2px]">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-gray-900 shadow-md">
              <Lock className="h-5 w-5" />
            </div>
            <span className="mt-2 rounded-lg bg-gray-950/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white">
              Premium Track
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        
        {/* Instructor */}
        <p className="text-xs text-gray-400 font-medium">{course.instructor}</p>

        {/* Title */}
        <h3 className="mt-1.5 text-base font-bold text-gray-900 leading-snug tracking-tight group-hover:text-indigo-600 transition-colors">
          {course.title}
        </h3>

        {/* Description */}
        <p className="mt-2 text-xs text-gray-500 line-clamp-2 leading-relaxed">
          {course.description}
        </p>

        {/* Info stats bar */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3 text-[11px] font-medium text-gray-400">
          <div className="flex items-center space-x-1.5">
            <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
            <span className="text-gray-700 font-semibold">{course.rating.toFixed(1)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="h-3.5 w-3.5" />
            <span>{course.duration}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="h-3.5 w-3.5" />
            <span>{course.enrollments.toLocaleString()} enrolled</span>
          </div>
        </div>

        {/* Progress / Actions */}
        <div className="mt-5 pt-3 border-t border-gray-50">
          {isEnrolled ? (
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-gray-500 mb-1.5">
                <span>Course Progress</span>
                <span className="font-semibold text-indigo-600">{completionPercent}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                <div 
                  className="h-full rounded-full bg-indigo-600 transition-all duration-500" 
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
              <button
                onClick={() => onSelect(course)}
                className="mt-3 w-full rounded-xl bg-gray-50 border border-gray-100 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-100 transition-all text-center block cursor-pointer"
              >
                Resume Learning
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">Investment</p>
                <p className="text-base font-extrabold text-gray-900 leading-none">
                  {course.price === 0 ? "Free Access" : `$${course.price.toFixed(2)}`}
                </p>
              </div>

              {isLocked ? (
                <button
                  onClick={() => onUnlockClick(course)}
                  className="flex items-center space-x-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer"
                >
                  <Lock className="h-3 w-3" />
                  <span>Buy Course</span>
                </button>
              ) : (
                <button
                  onClick={() => onSelect(course)}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-100 hover:shadow-indigo-200 transition-all cursor-pointer"
                >
                  Start Now
                </button>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
