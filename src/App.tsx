import React, { useState, useEffect } from 'react';
import { Compass, BookOpen, Sparkles, PlusCircle, Search, SlidersHorizontal, Trash2, ShieldCheck, Award, GraduationCap, ArrowRight, Sparkle } from 'lucide-react';
import { Course, CourseCategory, DifficultyLevel, UserProgress } from './types';
import Navbar from './components/Navbar';
import CourseCard from './components/CourseCard';
import CheckoutDrawer from './components/CheckoutDrawer';
import CourseViewer from './components/CourseViewer';
import AIAdvisor from './components/AIAdvisor';
import CourseCreator from './components/CourseCreator';

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<{ [courseId: string]: UserProgress }>({});
  
  // Default user derived from user metadata (and fully updateable via Profile UI!)
  const [currentUser, setCurrentUser] = useState({
    name: "Pravin Venkatesh",
    email: "pravinvenkatesh32@gmail.com"
  });

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  // Interactive flow states
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseToUnlock, setCourseToUnlock] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch Courses & Progress on Mount / User change
  useEffect(() => {
    fetchCoursesAndProgress();
  }, [currentUser.email]);

  const fetchCoursesAndProgress = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch catalog
      const coursesRes = await fetch('/api/courses');
      const coursesData = await coursesRes.json();
      setCourses(coursesData);

      // 2. Fetch user profile name/avatar
      const profileRes = await fetch(`/api/user/profile/${currentUser.email}`);
      const profileData = await profileRes.json();
      if (profileData && profileData.name) {
        setCurrentUser(prev => ({ ...prev, name: profileData.name }));
      }

      // 3. Fetch progress details
      const progressRes = await fetch(`/api/user/progress?email=${currentUser.email}`);
      const progressData = await progressRes.json();
      setProgress(progressData);
    } catch (err) {
      console.error("Error loading LMS initial states:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Update Profile on Server
  const handleUpdateProfile = async (name: string, email: string) => {
    try {
      const response = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
      });
      const data = await response.json();
      setCurrentUser({ name: data.name, email: data.email });
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  // Handle Enrollment
  const handleEnroll = async (courseId: string) => {
    try {
      const response = await fetch(`/api/courses/${courseId}/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Enrollment failed.");
      }

      // Reload progress state
      await fetchCoursesAndProgress();
    } catch (err: any) {
      alert(err.message || "Failed to enroll. Course might be premium.");
    }
  };

  // Lesson check complete toggle
  const handleLessonCompletedToggle = async (courseId: string, lessonId: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/courses/${courseId}/lessons/${lessonId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email, completed })
      });

      const updatedProgress = await response.json();
      setProgress(prev => ({
        ...prev,
        [courseId]: updatedProgress
      }));
    } catch (err) {
      console.error("Error saving lesson completion status:", err);
    }
  };

  // Submit final quiz success
  const handleQuizCompleted = async (courseId: string, result: any) => {
    // Reload progress to ensure certificate is tracked
    const progressRes = await fetch(`/api/user/progress?email=${currentUser.email}`);
    const progressData = await progressRes.json();
    setProgress(progressData);
  };

  // Create new custom course
  const handleCourseCreated = (newCourse: Course) => {
    setCourses(prev => [...prev, newCourse]);
    setActiveTab('explore');
    // Select it instantly for viewing
    setSelectedCourse(newCourse);
  };

  // Delete Course
  const handleDeleteCourse = async (courseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this custom course? This cannot be undone.")) return;

    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setCourses(prev => prev.filter(c => c.id !== courseId));
        if (selectedCourse?.id === courseId) {
          setSelectedCourse(null);
        }
      }
    } catch (err) {
      console.error("Error deleting course:", err);
    }
  };

  // Filters logic
  const filteredCourses = courses.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || c.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || c.difficulty === selectedDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const enrolledCourses = courses.filter(c => progress[c.id]?.enrolled);
  const completedCourses = courses.filter(c => progress[c.id]?.passedQuiz);

  return (
    <div className="min-h-screen bg-stone-50/40 text-gray-900 font-sans antialiased flex flex-col selection:bg-indigo-100">
      
      {/* Navigation header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedCourse(null); // Clear selected course when hopping tabs
        }}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        onUpdateProfile={handleUpdateProfile}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="h-10 w-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
            <span className="text-xs font-semibold text-gray-500 font-mono uppercase tracking-widest">Initializing LMS Workspace...</span>
          </div>
        ) : selectedCourse ? (
          
          /* COURSE VIEWER VIEWPORT (Lesson Streaming, Chapters list, Quiz Module) */
          <CourseViewer
            course={selectedCourse}
            progress={progress[selectedCourse.id]}
            userEmail={currentUser.email}
            userName={currentUser.name}
            onLessonCompletedToggle={(lessonId, completed) => handleLessonCompletedToggle(selectedCourse.id, lessonId, completed)}
            onQuizCompleted={(res) => handleQuizCompleted(selectedCourse.id, res)}
            onBackToCatalog={() => setSelectedCourse(null)}
          />

        ) : (
          
          /* PRIMARY TAB SECTIONS */
          <div>
            {activeTab === 'explore' && (
              <div className="space-y-8 animate-fade">
                
                {/* Visual Banner promotion alert */}
                <div className="bg-indigo-50 border border-indigo-100/50 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-700 shrink-0">
                      <Sparkle className="h-5 w-5 animate-spin" style={{ animationDuration: '4s' }} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-indigo-950">LMS Premium Promotion Active!</h4>
                      <p className="text-[10px] text-indigo-600 font-medium">Use checkout coupon <strong>LEARN50</strong> (50% Off) or <strong>FREEAI</strong> (100% Free unlock) to access premium courses!</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[9px] font-mono font-bold bg-indigo-600 text-white px-2 py-1 rounded">COUPON: LEARN50</span>
                    <span className="text-[9px] font-mono font-bold bg-indigo-600 text-white px-2 py-1 rounded">COUPON: FREEAI</span>
                  </div>
                </div>

                {/* Search and Filters Bar */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch">
                  
                  {/* Keyword Input search */}
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search courses, syllabuses, instructors..."
                      className="w-full rounded-2xl border border-gray-200 bg-white pl-11 pr-4 py-3 text-xs focus:border-indigo-500 focus:outline-none shadow-sm"
                    />
                    <Search className="h-4 w-4 text-gray-400 absolute left-4 top-3.5" />
                  </div>

                  {/* Dropdown Filters */}
                  <div className="flex flex-wrap gap-2 items-center">
                    
                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {['all', ...Object.values(CourseCategory)].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                            (cat === 'all' && selectedCategory === 'all') || selectedCategory === cat
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-100 hover:bg-gray-50'
                          }`}
                        >
                          {cat === 'all' ? 'All Focuses' : cat}
                        </button>
                      ))}
                    </div>

                    {/* Difficulty selector */}
                    <select
                      value={selectedDifficulty}
                      onChange={(e) => setSelectedDifficulty(e.target.value)}
                      className="rounded-xl border border-gray-100 bg-white px-3 py-2 text-xs font-semibold text-gray-600 focus:outline-none shadow-sm cursor-pointer"
                    >
                      <option value="all">All Difficulties</option>
                      {Object.values(DifficultyLevel).map(diff => (
                        <option key={diff} value={diff}>{diff}</option>
                      ))}
                    </select>

                  </div>
                </div>

                {/* Course Grid layout */}
                {filteredCourses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-12 text-center text-gray-500">
                    <Compass className="h-10 w-10 mx-auto text-gray-400 mb-3" />
                    <h4 className="text-sm font-bold text-gray-900">No Courses Found</h4>
                    <p className="text-xs text-gray-500 mt-1">Try adjusting your filters, query terms, or create a custom course syllabus.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCourses.map((course) => (
                      <div key={course.id} className="relative">
                        <CourseCard
                          course={course}
                          progress={progress[course.id]}
                          onSelect={(c) => {
                            // Check if locked
                            if (c.isPremium && !progress[c.id]?.unlocked) {
                              setCourseToUnlock(c);
                            } else {
                              // Auto enroll on click if not enrolled yet (for free courses)
                              if (!progress[c.id]?.enrolled) {
                                handleEnroll(c.id);
                              }
                              setSelectedCourse(c);
                            }
                          }}
                          onUnlockClick={(c) => setCourseToUnlock(c)}
                        />
                        
                        {/* Custom Course Deletion Badge */}
                        {!course.id.startsWith('course-webdev-1') && !course.id.startsWith('course-ai-1') && !course.id.startsWith('course-design-1') && (
                          <button
                            onClick={(e) => handleDeleteCourse(course.id, e)}
                            className="absolute right-3.5 top-[140px] z-10 bg-white hover:bg-rose-50 border border-gray-100 p-2 rounded-full text-gray-400 hover:text-rose-600 shadow transition-all cursor-pointer"
                            title="Delete custom published course"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'learning' && (
              <div className="space-y-8 animate-fade">
                
                {/* Completed Credentials Widget bar at the top */}
                {completedCourses.length > 0 && (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50/30 p-5 space-y-3.5">
                    <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center space-x-1.5">
                      <Award className="h-4 w-4 text-amber-500" />
                      <span>Earned Certifications Portfolio</span>
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {completedCourses.map((c) => (
                        <div 
                          key={c.id} 
                          className="rounded-xl border border-amber-200 bg-white p-3.5 flex items-center space-x-3 shadow-sm hover:shadow transition cursor-pointer max-w-sm shrink-0"
                          onClick={() => setSelectedCourse(c)}
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700 shrink-0">
                            <GraduationCap className="h-5 w-5" />
                          </div>
                          <div className="truncate">
                            <h5 className="text-xs font-bold text-gray-900 truncate">{c.title}</h5>
                            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Diploma Issued ✓</p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-amber-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Enrolled active Courses list */}
                {enrolledCourses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 p-12 text-center text-gray-500">
                    <BookOpen className="h-10 w-10 mx-auto text-gray-400 mb-3" />
                    <h4 className="text-sm font-bold text-gray-900">Your Study desk is Empty</h4>
                    <p className="text-xs text-gray-500 mt-1">Explore our custom catalogs, enroll in tracks, or check recommendations.</p>
                    <button
                      onClick={() => setActiveTab('explore')}
                      className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-indigo-700 cursor-pointer"
                    >
                      Browse Catalogs
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Enrolled Study Tracks</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {enrolledCourses.map((course) => (
                        <div key={course.id}>
                          <CourseCard
                            course={course}
                            progress={progress[course.id]}
                            onSelect={(c) => setSelectedCourse(c)}
                            onUnlockClick={(c) => setCourseToUnlock(c)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'advisor' && (
              /* PERSONALIZED AI ADVISORY RECOMMENDATIONS MODULE */
              <AIAdvisor
                userEmail={currentUser.email}
                userName={currentUser.name}
                courses={courses}
                onSelectCourse={(c) => {
                  // If not unlocked, lock check
                  if (c.isPremium && !progress[c.id]?.unlocked) {
                    setCourseToUnlock(c);
                  } else {
                    if (!progress[c.id]?.enrolled) {
                      handleEnroll(c.id);
                    }
                    setSelectedCourse(c);
                  }
                }}
                enrolledCourseIds={enrolledCourses.map(c => c.id)}
              />
            )}

            {activeTab === 'create' && (
              /* COURSE CREATOR SILLABUS EDITOR MODULE */
              <CourseCreator
                onCourseCreated={handleCourseCreated}
                onCancel={() => setActiveTab('explore')}
              />
            )}
          </div>
        )}

      </main>

      {/* RENDER ACTIVE CHECKOUT PAYMENT MODAL DRAWER */}
      {courseToUnlock && (
        <CheckoutDrawer
          course={courseToUnlock}
          userEmail={currentUser.email}
          userName={currentUser.name}
          onClose={() => setCourseToUnlock(null)}
          onSuccess={(unlockedCourseId) => {
            // Re-fetch all states to capture the newly unlocked flag
            fetchCoursesAndProgress().then(() => {
              // Automatically enroll them upon purchase success
              handleEnroll(unlockedCourseId);
            });
          }}
        />
      )}

      {/* FOOTER */}
      <footer className="bg-white border-t border-gray-100 py-6 mt-12 no-print">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="text-[10px] font-mono tracking-wider text-indigo-600 uppercase font-bold">LMS System Node</p>
          <p className="text-[10px] text-gray-400">© 2026 E-Academy. All demo credit credentials, mock payments, and curricula fully simulated.</p>
        </div>
      </footer>

    </div>
  );
}
