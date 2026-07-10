import React, { useState, useEffect, useRef } from 'react';
import { Play, CheckCircle2, ChevronRight, FileText, Award, Calendar, ChevronDown, ListVideo, Eye, HelpCircle, CheckCircle } from 'lucide-react';
import { Course, Lesson, UserProgress, Chapter } from '../types';
import QuizPlayer from './QuizPlayer';
import CertificateModal from './CertificateModal';

interface CourseViewerProps {
  course: Course;
  progress?: UserProgress;
  userEmail: string;
  userName: string;
  onLessonCompletedToggle: (lessonId: string, completed: boolean) => void;
  onQuizCompleted: (result: { score: number; passed: boolean; certificate: any | null }) => void;
  onBackToCatalog: () => void;
}

export default function CourseViewer({
  course,
  progress,
  userEmail,
  userName,
  onLessonCompletedToggle,
  onQuizCompleted,
  onBackToCatalog
}: CourseViewerProps) {
  // Find first lesson to play by default
  const firstLesson = course.chapters[0]?.lessons[0];
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(firstLesson || null);
  const [activeTab, setActiveTab] = useState<'video' | 'quiz'>('video');
  const [showCertificate, setShowCertificate] = useState(false);
  const [certificateData, setCertificateData] = useState<any | null>(null);

  // Video element ref to track progress
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaybackSpeed, setVideoPlaybackSpeed] = useState(1);

  // Load existing certificate if passed already
  useEffect(() => {
    if (progress?.passedQuiz && progress.certificateId) {
      fetch(`/api/certificates/${progress.certificateId}`)
        .then(res => res.json())
        .then(data => setCertificateData(data))
        .catch(err => console.error("Error fetching certificate:", err));
    } else {
      setCertificateData(null);
    }
  }, [progress, course.id]);

  // Handle active lesson video completion triggers (auto mark as complete when watched)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      // Auto complete if watched 90%
      if (video.duration && activeLesson) {
        const percent = video.currentTime / video.duration;
        const isAlreadyComplete = progress?.completedLessons.includes(activeLesson.id);
        if (percent > 0.9 && !isAlreadyComplete) {
          onLessonCompletedToggle(activeLesson.id, true);
        }
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [activeLesson, progress, onLessonCompletedToggle]);

  // Detect YouTube vs direct stream URL
  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  const getYouTubeEmbedUrl = (url: string) => {
    let videoId = '';
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0] || '';
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    }
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const handleLessonSelect = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setActiveTab('video');
  };

  // Syllabus completion metrics
  const totalLessons = course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
  const completedLessonsCount = progress?.completedLessons.length || 0;
  const isAllLessonsCompleted = completedLessonsCount === totalLessons;

  return (
    <div className="space-y-6 animate-fade">
      
      {/* Course Title Breadcrumb Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-gray-100 pb-4 gap-2">
        <div>
          <button 
            onClick={onBackToCatalog} 
            className="text-xs font-semibold text-gray-400 hover:text-indigo-600 transition"
          >
            ← Back to Catalog
          </button>
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight mt-1">{course.title}</h1>
        </div>

        {/* Certificate Display badge */}
        {progress?.passedQuiz && certificateData && (
          <button
            onClick={() => setShowCertificate(true)}
            className="flex items-center space-x-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-amber-100 transition cursor-pointer"
          >
            <Award className="h-4 w-4" />
            <span>View Earned Certificate</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT / CENTER VIEWPORT (Video Stream / Active Quiz) */}
        <div className="lg:col-span-2 space-y-6">
          
          {activeTab === 'video' && activeLesson ? (
            <div className="space-y-4">
              {/* Media Player wrapper */}
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black border border-gray-950 shadow-md">
                
                {isYouTubeUrl(activeLesson.videoUrl) ? (
                  <iframe
                    src={getYouTubeEmbedUrl(activeLesson.videoUrl)}
                    title={activeLesson.title}
                    className="absolute inset-0 h-full w-full border-none"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    ref={videoRef}
                    key={activeLesson.id}
                    src={activeLesson.videoUrl}
                    controls
                    autoPlay
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                )}

                {/* Direct stream playback controls for HTML5 Video */}
                {!isYouTubeUrl(activeLesson.videoUrl) && (
                  <div className="absolute top-3 right-3 flex items-center space-x-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-lg text-white text-[10px] font-bold">
                    <span>Speed:</span>
                    {[1, 1.25, 1.5, 2].map(speed => (
                      <button
                        key={speed}
                        onClick={() => {
                          setVideoPlaybackSpeed(speed);
                          if (videoRef.current) videoRef.current.playbackRate = speed;
                        }}
                        className={`px-1.5 py-0.5 rounded ${videoPlaybackSpeed === speed ? 'bg-indigo-600' : 'hover:bg-white/20'}`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Lesson meta text */}
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-base font-extrabold text-gray-900 tracking-tight">{activeLesson.title}</h2>
                    <p className="text-xs text-gray-500 font-medium">Lesson Duration: {activeLesson.duration}</p>
                  </div>

                  {/* Manual Mark Complete checkbox */}
                  <button
                    onClick={() => onLessonCompletedToggle(activeLesson.id, !progress?.completedLessons.includes(activeLesson.id))}
                    className={`flex items-center space-x-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                      progress?.completedLessons.includes(activeLesson.id)
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <CheckCircle className={`h-4 w-4 ${progress?.completedLessons.includes(activeLesson.id) ? 'fill-emerald-100 text-emerald-600' : 'text-gray-400'}`} />
                    <span>{progress?.completedLessons.includes(activeLesson.id) ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100/50">
                  {activeLesson.description || "In this session, explore advanced techniques aligning semantic elements, structure configurations, layout balances, and API requirements."}
                </p>
              </div>
            </div>
          ) : activeTab === 'quiz' && course.quiz ? (
            /* QUIZ PLAYER PORT */
            <QuizPlayer
              quiz={course.quiz}
              userEmail={userEmail}
              userName={userName}
              onQuizSubmitSuccess={(res) => {
                onQuizCompleted(res);
                if (res.certificate) {
                  setCertificateData(res.certificate);
                }
              }}
              onClose={() => setActiveTab('video')}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 p-12 text-center text-gray-500">
              No lesson selected.
            </div>
          )}

        </div>

        {/* RIGHT PANEL: Chapter Syllabus Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          
          {/* Syllabus Progress Card */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 space-y-3.5 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-wider">
              <span>Syllabus Progress</span>
              <span className="text-indigo-600">{completedLessonsCount}/{totalLessons} Lessons Completed</span>
            </div>
            
            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-600 transition-all duration-300" 
                style={{ width: `${totalLessons > 0 ? (completedLessonsCount / totalLessons) * 100 : 0}%` }}
              />
            </div>

            {/* Quiz access controller call to action button */}
            {course.quiz && (
              <button
                onClick={() => setActiveTab('quiz')}
                disabled={completedLessonsCount === 0}
                className={`w-full rounded-xl py-3 text-xs font-bold text-center flex items-center justify-center space-x-2 transition shadow-sm cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'bg-indigo-50 border border-indigo-100 text-indigo-700 font-semibold'
                    : isAllLessonsCompleted
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100'
                    : 'bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 hover:text-indigo-800'
                }`}
              >
                <Award className="h-4 w-4" />
                <span>Take Certification Exam</span>
              </button>
            )}
          </div>

          {/* List of chapters with scrollable lessons */}
          <div className="space-y-2.5">
            {course.chapters.map((chapter, cIdx) => (
              <div key={chapter.id} className="rounded-xl border border-gray-100 bg-white p-4 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xs font-bold text-gray-900 tracking-tight leading-none">
                      {chapter.title}
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-1">{chapter.description || "Comprehensive syllabus overview."}</p>
                  </div>
                </div>

                {/* Lessons mapping inside Chapter */}
                <div className="space-y-1.5 pt-2">
                  {chapter.lessons.map((lesson) => {
                    const isLessonActive = activeLesson?.id === lesson.id;
                    const isCompleted = progress?.completedLessons.includes(lesson.id);

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => handleLessonSelect(lesson)}
                        className={`w-full text-left rounded-xl p-2.5 text-xs transition flex items-center justify-between border cursor-pointer ${
                          isLessonActive
                            ? 'border-indigo-600 bg-indigo-50/30 text-indigo-900 font-semibold shadow-sm'
                            : 'border-transparent text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                          ) : (
                            <Play className={`h-3.5 w-3.5 shrink-0 ${isLessonActive ? 'text-indigo-600' : 'text-gray-400'}`} />
                          )}
                          <span className="truncate leading-none">{lesson.title}</span>
                        </div>
                        <span className="text-[9px] font-mono text-gray-400 shrink-0 pl-1">{lesson.duration}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* RENDER CERTIFICATE MODAL SCREEN */}
      {showCertificate && certificateData && (
        <CertificateModal
          certificate={certificateData}
          onClose={() => setShowCertificate(false)}
        />
      )}

    </div>
  );
}
