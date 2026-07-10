import React, { useState, useEffect } from 'react';
import { Sparkles, Compass, CheckCircle2, Target, Trophy, ChevronRight, BookOpen, Clock, Loader } from 'lucide-react';
import { Course, RecommendationResponse } from '../types';

interface AIAdvisorProps {
  userEmail: string;
  userName: string;
  courses: Course[];
  onSelectCourse: (course: Course) => void;
  enrolledCourseIds: string[];
}

export default function AIAdvisor({ userEmail, userName, courses, onSelectCourse, enrolledCourseIds }: AIAdvisorProps) {
  const [careerGoal, setCareerGoal] = useState('Full-Stack Software Engineer');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Web Development', 'Artificial Intelligence & ML']);
  const [learningStyle, setLearningStyle] = useState('practical');
  const [dailyTimeBudget, setDailyTimeBudget] = useState(30);

  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [recommendation, setRecommendation] = useState<RecommendationResponse | null>(null);
  const [error, setError] = useState('');

  // Available general categories in our LMS
  const categories = [
    'Web Development',
    'Artificial Intelligence & ML',
    'UI/UX & Creative Design',
    'Digital Marketing',
    'Business & Leadership'
  ];

  const handleInterestToggle = (category: string) => {
    setSelectedInterests(prev => 
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleConsult = async () => {
    if (selectedInterests.length === 0) {
      setError('Please select at least one interest to help Gemini guide you.');
      return;
    }

    setError('');
    setIsLoading(true);
    setLoadingStep('Reviewing your learning history & completed chapters...');

    try {
      const steps = [
        'Analyzing current job trends for ' + careerGoal + '...',
        'Matching curriculum modules from the course catalog...',
        'Synthesizing personalized daily tracks using Gemini 3.5 Flash...'
      ];

      // Stagger visual progress steps
      let stepIdx = 0;
      const stepInterval = setInterval(() => {
        if (stepIdx < steps.length) {
          setLoadingStep(steps[stepIdx]);
          stepIdx++;
        } else {
          clearInterval(stepInterval);
        }
      }, 1000);

      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interests: selectedInterests,
          careerGoal,
          learningStyle,
          dailyTimeBudget,
          email: userEmail
        })
      });

      const data = await response.json();
      clearInterval(stepInterval);

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate recommendations.");
      }

      setRecommendation(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'The AI Advisor is currently busy. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-fill recommendation on first load if none exists to keep dashboard active and friendly
  useEffect(() => {
    // We can run handleConsult once initially or just show the setup form. Let's show the interactive setup!
  }, []);

  return (
    <div className="space-y-8 animate-fade">
      
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-900 to-slate-900 p-6 md:p-8 text-white relative overflow-hidden shadow-lg shadow-indigo-900/15">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center space-x-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Advanced AI Advisory Module</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">Meet Your Personalized Learning Coach</h2>
          <p className="text-xs md:text-sm text-indigo-100/90 leading-relaxed">
            Configure your professional ambitions, preferences, and daily calendar. Our custom model analyzes your progress data and builds tailored milestones, study trackers, and course suggestions.
          </p>
        </div>
        {/* Subtle background circles */}
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-600/10" />
        <div className="absolute -left-20 -bottom-20 h-80 w-80 rounded-full bg-slate-500/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT PANEL: Setup Preferences Form */}
        <div className="lg:col-span-1 rounded-2xl border border-gray-100 bg-white p-6 space-y-5 shadow-sm h-fit">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center space-x-2">
            <span>Career Profiling</span>
          </h3>

          <div className="space-y-4">
            {/* Career Goal */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">What is your target professional goal?</label>
              <input
                type="text"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                placeholder="e.g. Senior Machine Learning Engineer"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {/* Learning Style */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Preferred Study Style</label>
              <select
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs bg-white focus:border-indigo-500 focus:outline-none"
              >
                <option value="practical">Hands-on Code & Practical Quizzes</option>
                <option value="visual">High-Fidelity Video Demonstrations</option>
                <option value="theoretical">Academic Foundations & Structural Principles</option>
              </select>
            </div>

            {/* Daily Time commitment */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Daily Time Commitment</label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="15"
                  max="120"
                  step="15"
                  value={dailyTimeBudget}
                  onChange={(e) => setDailyTimeBudget(parseInt(e.target.value, 10))}
                  className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg shrink-0">
                  {dailyTimeBudget} mins
                </span>
              </div>
            </div>

            {/* Area of interests (Checklist) */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Topics of Focus</label>
              <div className="space-y-1.5">
                {categories.map((cat) => {
                  const isChecked = selectedInterests.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleInterestToggle(cat)}
                      className={`w-full text-left rounded-xl border px-3 py-2 text-xs font-medium transition flex items-center justify-between cursor-pointer ${
                        isChecked 
                          ? 'border-indigo-600 bg-indigo-50/30 text-indigo-900 font-semibold' 
                          : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        isChecked ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-gray-300'
                      }`}>
                        {isChecked && <span className="h-1 w-1 rounded-full bg-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {error && <p className="text-xs text-rose-500 font-medium leading-tight">{error}</p>}

          <button
            onClick={handleConsult}
            disabled={isLoading}
            className="w-full flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 py-3 text-xs font-bold text-white shadow-md shadow-indigo-100 disabled:opacity-50 transition cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader className="h-4 w-4 animate-spin" />
                <span>Consulting Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Consult AI Advisor</span>
              </>
            )}
          </button>
        </div>

        {/* RIGHT PANEL: Output Results */}
        <div className="lg:col-span-2 space-y-6">
          
          {isLoading ? (
            /* Loading State card */
            <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center flex flex-col items-center justify-center space-y-4 shadow-sm min-h-[350px]">
              <div className="h-12 w-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
              <p className="text-base font-bold text-gray-900">Formulating Learning Strategies</p>
              <p className="text-xs text-gray-500 max-w-sm">{loadingStep}</p>
            </div>
          ) : recommendation ? (
            /* Recommendations Dashboard */
            <div className="space-y-6 animate-fade">
              
              {/* Advisor speech bubble note */}
              <div className="rounded-2xl bg-indigo-50/50 border border-indigo-100/70 p-5 space-y-3 relative">
                <div className="flex items-center space-x-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-indigo-900">Coaching Strategy Formulation</h4>
                    <p className="text-[10px] text-indigo-600 font-medium font-mono uppercase">Status: Tailored Analysis Ready</p>
                  </div>
                </div>
                <p className="text-xs text-gray-700 leading-relaxed italic">
                  "{recommendation.advisorNotes}"
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Recommended course matching cards */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4 shadow-sm">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <BookOpen className="h-4 w-4 text-indigo-500" />
                    <span>Selected Catalog Enrolments</span>
                  </h4>

                  <div className="space-y-2">
                    {recommendation.recommendedCourseIds.map((courseId) => {
                      const course = courses.find(c => c.id === courseId);
                      if (!course) return null;
                      const isEnrolled = enrolledCourseIds.includes(course.id);
                      return (
                        <div 
                          key={course.id}
                          className="group rounded-xl border border-gray-100 p-3 hover:border-indigo-100 transition-all cursor-pointer flex items-center justify-between"
                          onClick={() => onSelectCourse(course)}
                        >
                          <div className="flex items-center space-x-3 truncate">
                            <img src={course.imageUrl} className="h-10 w-14 object-cover rounded" referrerPolicy="no-referrer" />
                            <div className="truncate">
                              <h5 className="text-xs font-bold text-gray-900 group-hover:text-indigo-600 truncate">{course.title}</h5>
                              <p className="text-[10px] text-gray-400 font-semibold">{course.difficulty} · {course.category}</p>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-gray-400 shrink-0 group-hover:translate-x-0.5 transition" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Daily Checklist */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4 shadow-sm">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <Clock className="h-4 w-4 text-indigo-500" />
                    <span>Daily Study Habit Checklist</span>
                  </h4>
                  <div className="space-y-2.5">
                    {recommendation.dailyGoals.map((goal, idx) => (
                      <div key={idx} className="flex items-start space-x-2.5 text-xs text-gray-700">
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{goal}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Study Tracks (Vertical Roadmap Timeline) */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 space-y-4 shadow-sm">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Target className="h-4 w-4 text-indigo-500" />
                  <span>Personalized Milestones Track</span>
                </h4>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                  {recommendation.personalizedTracks.map((track, tIdx) => (
                    <div key={tIdx} className="relative space-y-2">
                      {/* Timeline dot */}
                      <span className="absolute -left-6 top-1 flex h-5.5 w-5.5 items-center justify-center rounded-full bg-indigo-50 border border-indigo-200 text-[10px] font-bold text-indigo-600">
                        {tIdx + 1}
                      </span>
                      <div>
                        <h5 className="text-xs font-bold text-gray-900">{track.title}</h5>
                        <p className="text-[10px] text-gray-500 leading-relaxed">{track.description}</p>
                      </div>
                      
                      {/* Milestones badges row */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {track.milestones.map((ms, mIdx) => (
                          <span key={mIdx} className="rounded bg-gray-50 border border-gray-100 px-2 py-0.5 text-[9px] font-medium text-gray-600">
                            {ms}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            /* Welcome Idle Screen state */
            <div className="rounded-2xl border border-dashed border-gray-200 p-12 text-center flex flex-col items-center justify-center space-y-4 min-h-[350px]">
              <div className="h-14 w-14 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Sparkles className="h-7 w-7" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900">Advisor Consultation Pending</h4>
                <p className="text-xs text-gray-500 max-w-sm mt-1 leading-relaxed">
                  Your customized learning pathway is empty. Pick your target career goal and interests on the left, then click <strong>Consult AI Advisor</strong> to prompt Gemini.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
