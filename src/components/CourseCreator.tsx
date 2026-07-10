import React, { useState } from 'react';
import { Plus, Trash2, Check, BookOpen, AlertCircle, FilePlus } from 'lucide-react';
import { CourseCategory, DifficultyLevel, Course } from '../types';

interface CourseCreatorProps {
  onCourseCreated: (newCourse: Course) => void;
  onCancel: () => void;
}

export default function CourseCreator({ onCourseCreated, onCancel }: CourseCreatorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CourseCategory.WEB_DEV);
  const [difficulty, setDifficulty] = useState(DifficultyLevel.BEGINNER);
  const [imageUrl, setImageUrl] = useState('');
  const [instructor, setInstructor] = useState('Sarah Jenkins, Principal Engineer');
  const [isPremium, setIsPremium] = useState(false);
  const [price, setPrice] = useState('19.99');

  // Chapters & Lessons structural state
  const [chapters, setChapters] = useState([
    {
      title: 'Chapter 1: Getting Started Foundations',
      description: 'Foundational principles and environment setup.',
      lessons: [
        {
          title: 'Lesson 1: Introductory Sandbox Tour',
          description: 'A detailed high-level walkthrough of standard workflow setups.',
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          duration: '10:00'
        }
      ]
    }
  ]);

  // Quiz structural state
  const [quizQuestions, setQuizQuestions] = useState([
    {
      text: 'Which of the following describes the core mission of this track?',
      options: ['Option A: To master syntax', 'Option B: To design high-performance nodes', 'Option C: To learn visual arts', 'Option D: Option A & B'],
      correctAnswerIndex: 3,
      explanation: 'Both syntax mastery and node architecture are key components of engineering excellence.'
    }
  ]);

  const [error, setError] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  // Chapter Helpers
  const addChapter = () => {
    setChapters([
      ...chapters,
      {
        title: `Chapter ${chapters.length + 1}: Next Stage`,
        description: '',
        lessons: [
          {
            title: 'Lesson 1: Foundations',
            description: '',
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            duration: '10:00'
          }
        ]
      }
    ]);
  };

  const removeChapter = (cIdx: number) => {
    if (chapters.length <= 1) return;
    setChapters(chapters.filter((_, idx) => idx !== cIdx));
  };

  const updateChapter = (cIdx: number, field: string, value: string) => {
    const updated = [...chapters];
    updated[cIdx] = { ...updated[cIdx], [field]: value };
    setChapters(updated);
  };

  // Lesson Helpers
  const addLesson = (cIdx: number) => {
    const updated = [...chapters];
    updated[cIdx].lessons.push({
      title: `Lesson ${updated[cIdx].lessons.length + 1}: Deep Dive`,
      description: '',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      duration: '10:00'
    });
    setChapters(updated);
  };

  const removeLesson = (cIdx: number, lIdx: number) => {
    const updated = [...chapters];
    if (updated[cIdx].lessons.length <= 1) return;
    updated[cIdx].lessons = updated[cIdx].lessons.filter((_, idx) => idx !== lIdx);
    setChapters(updated);
  };

  const updateLesson = (cIdx: number, lIdx: number, field: string, value: string) => {
    const updated = [...chapters];
    updated[cIdx].lessons[lIdx] = { ...updated[cIdx].lessons[lIdx], [field]: value };
    setChapters(updated);
  };

  // Quiz Helpers
  const addQuizQuestion = () => {
    setQuizQuestions([
      ...quizQuestions,
      {
        text: 'New Practice Assessment Question?',
        options: ['Choice A', 'Choice B', 'Choice C', 'Choice D'],
        correctAnswerIndex: 0,
        explanation: 'Brief review explanation of why Choice A holds true.'
      }
    ]);
  };

  const removeQuizQuestion = (qIdx: number) => {
    if (quizQuestions.length <= 1) return;
    setQuizQuestions(quizQuestions.filter((_, idx) => idx !== qIdx));
  };

  const updateQuizQuestion = (qIdx: number, field: string, value: any) => {
    const updated = [...quizQuestions];
    updated[qIdx] = { ...updated[qIdx], [field]: value };
    setQuizQuestions(updated);
  };

  const updateQuizOption = (qIdx: number, oIdx: number, value: string) => {
    const updated = [...quizQuestions];
    const opts = [...updated[qIdx].options];
    opts[oIdx] = value;
    updated[qIdx].options = opts;
    setQuizQuestions(updated);
  };

  // Submit Handler
  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !description.trim() || !instructor.trim()) {
      setError('Please provide a course title, brief synopsis, and instructor profile.');
      return;
    }

    setIsPublishing(true);

    try {
      const response = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          category,
          difficulty,
          isPremium,
          price: isPremium ? parseFloat(price) : 0,
          instructor,
          imageUrl: imageUrl || undefined,
          chapters,
          quiz: {
            title: `${title} Certification Exam`,
            questions: quizQuestions
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to publish curriculum.");
      }

      onCourseCreated(data);
    } catch (err: any) {
      setError(err.message || "An error occurred during curriculum saving.");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <form onSubmit={handlePublish} className="space-y-8 max-w-4xl mx-auto pb-12 animate-fade">
      
      {/* Header Controls */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-5">
        <div>
          <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">Curriculum Publishing Studio</h2>
          <p className="text-xs text-gray-500 mt-1">Design course syllabus, write certification quizzes, and publish.</p>
        </div>
        <div className="flex space-x-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-gray-200 bg-white hover:bg-gray-50 px-4 py-2 text-xs font-bold text-gray-600 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPublishing}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-100 cursor-pointer"
          >
            {isPublishing ? "Publishing..." : "Publish Course"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-100 p-4 text-xs text-rose-600 flex items-start space-x-2">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SECTION 1: Core Specs */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 md:p-8 space-y-5 shadow-sm">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">1. Course Classification & Details</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Title */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Course Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
              placeholder="e.g. Mastering Neural Networks & Deep Learning"
            />
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Synopsis / Brief Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={3}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
              placeholder="An executive study tracking high-performance machine learning models, activation layers, and neural connections..."
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CourseCategory)}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs bg-white focus:border-indigo-500 focus:outline-none"
            >
              {Object.values(CourseCategory).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Difficulty Level</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs bg-white focus:border-indigo-500 focus:outline-none"
            >
              {Object.values(DifficultyLevel).map(diff => (
                <option key={diff} value={diff}>{diff}</option>
              ))}
            </select>
          </div>

          {/* Instructor profile */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Instructor Name & Profile</label>
            <input
              type="text"
              value={instructor}
              onChange={(e) => setInstructor(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
              placeholder="Elena Rostova, Principal Product Designer"
            />
          </div>

          {/* Custom Cover Image URL */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Course Cover Image (Public URL)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs focus:border-indigo-500 focus:outline-none"
              placeholder="https://images.unsplash.com/photo-... (Optional)"
            />
          </div>

          {/* Premium tier setup */}
          <div className="md:col-span-2 flex flex-wrap gap-6 items-center rounded-xl bg-gray-50 p-4 border border-gray-100">
            <label className="flex items-center space-x-2.5 cursor-pointer text-xs font-bold text-gray-800">
              <input
                type="checkbox"
                checked={isPremium}
                onChange={(e) => setIsPremium(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <span>Configure as Premium Track</span>
            </label>

            {isPremium && (
              <div className="flex items-center space-x-2 animate-fade">
                <label className="text-xs font-semibold text-gray-500">Tuition Price ($):</label>
                <input
                  type="number"
                  min="4.99"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none w-28 text-center"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: Chapters Syllabus */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">2. Chapter & Video Curriculum</h3>
          <button
            type="button"
            onClick={addChapter}
            className="flex items-center space-x-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Chapter Section</span>
          </button>
        </div>

        {chapters.map((ch, cIdx) => (
          <div key={cIdx} className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4 shadow-sm relative">
            
            {/* Chapter Header Edit row */}
            <div className="flex justify-between items-start border-b border-gray-50 pb-3">
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={ch.title}
                  onChange={(e) => updateChapter(cIdx, 'title', e.target.value)}
                  required
                  placeholder="Chapter Title"
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-bold text-gray-800 focus:border-indigo-500"
                />
                <input
                  type="text"
                  value={ch.description}
                  onChange={(e) => updateChapter(cIdx, 'description', e.target.value)}
                  placeholder="Chapter Brief Synopsis"
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-600 focus:border-indigo-500"
                />
              </div>
              
              {chapters.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeChapter(cIdx)}
                  className="text-gray-400 hover:text-rose-600 p-1.5 ml-2 rounded hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Lessons List inside Chapter */}
            <div className="space-y-3.5 pl-4 border-l-2 border-indigo-50">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Chapter Lessons</h4>
                <button
                  type="button"
                  onClick={() => addLesson(cIdx)}
                  className="flex items-center space-x-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>Add Lesson</span>
                </button>
              </div>

              {ch.lessons.map((les, lIdx) => (
                <div key={lIdx} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-gray-50/50 p-3.5 rounded-xl border border-gray-100 relative">
                  
                  {/* Lesson title */}
                  <div className="md:col-span-2">
                    <label className="block text-[9px] font-bold text-gray-400 mb-0.5">Lesson Title</label>
                    <input
                      type="text"
                      value={les.title}
                      onChange={(e) => updateLesson(cIdx, lIdx, 'title', e.target.value)}
                      required
                      placeholder="e.g. Lesson 1: Dynamic State Styling"
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500"
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-[9px] font-bold text-gray-400 mb-0.5">Duration (MM:SS)</label>
                    <input
                      type="text"
                      value={les.duration}
                      onChange={(e) => updateLesson(cIdx, lIdx, 'duration', e.target.value)}
                      required
                      placeholder="e.g. 12:45"
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-mono text-center focus:border-indigo-500"
                    />
                  </div>

                  {/* Video URL */}
                  <div className="md:col-span-3">
                    <label className="block text-[9px] font-bold text-gray-400 mb-0.5">Video Stream Link (Cloudinary, AWS S3, YouTube, or direct MP4 URL)</label>
                    <input
                      type="text"
                      value={les.videoUrl}
                      onChange={(e) => updateLesson(cIdx, lIdx, 'videoUrl', e.target.value)}
                      required
                      placeholder="e.g. https://commondatastorage.googleapis.com/...mp4"
                      className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs focus:border-indigo-500"
                    />
                  </div>

                  {ch.lessons.length > 1 && (
                    <div className="flex items-end justify-end">
                      <button
                        type="button"
                        onClick={() => removeLesson(cIdx, lIdx)}
                        className="text-gray-400 hover:text-rose-600 p-1.5 rounded hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Optional Lesson Description */}
                  <div className="md:col-span-4 pt-1 border-t border-dashed border-gray-100">
                    <input
                      type="text"
                      value={les.description || ''}
                      onChange={(e) => updateLesson(cIdx, lIdx, 'description', e.target.value)}
                      placeholder="Brief lesson overview summary detail..."
                      className="w-full bg-transparent border-none p-0 text-xs text-gray-500 focus:outline-none focus:ring-0"
                    />
                  </div>

                </div>
              ))}
            </div>

          </div>
        ))}
      </div>

      {/* SECTION 3: Course Quizzes */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">3. Certification Quizzes Setup</h3>
          <button
            type="button"
            onClick={addQuizQuestion}
            className="flex items-center space-x-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Quiz Question</span>
          </button>
        </div>

        {quizQuestions.map((q, qIdx) => (
          <div key={qIdx} className="rounded-2xl border border-gray-100 bg-white p-5 space-y-4 shadow-sm relative">
            
            {/* Question Text & Delete button */}
            <div className="flex justify-between items-start border-b border-gray-50 pb-3">
              <div className="flex-1">
                <label className="block text-[10px] font-bold text-indigo-600 uppercase tracking-wide mb-1">Question {qIdx + 1}</label>
                <input
                  type="text"
                  value={q.text}
                  onChange={(e) => updateQuizQuestion(qIdx, 'text', e.target.value)}
                  required
                  placeholder="Multiple choice question phrasing?"
                  className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-800 focus:border-indigo-500"
                />
              </div>
              
              {quizQuestions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuizQuestion(qIdx)}
                  className="text-gray-400 hover:text-rose-600 p-1.5 ml-2 rounded hover:bg-rose-50 cursor-pointer animate-fade"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Answer Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-4">
              {q.options.map((opt, oIdx) => (
                <div key={oIdx} className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name={`correct-answer-${qIdx}`}
                      checked={q.correctAnswerIndex === oIdx}
                      onChange={() => updateQuizQuestion(qIdx, 'correctAnswerIndex', oIdx)}
                      className="h-3.5 w-3.5 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateQuizOption(qIdx, oIdx, e.target.value)}
                      required
                      placeholder={`Choice Option ${oIdx + 1}`}
                      className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:border-indigo-500 bg-gray-50/50"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Explanation & Feedback details */}
            <div className="pl-4 space-y-2 pt-2 border-t border-gray-50 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] font-bold text-gray-400 mb-0.5">Explanation for Right Answer</label>
                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) => updateQuizQuestion(qIdx, 'explanation', e.target.value)}
                  required
                  placeholder="Review feedback for correct selection..."
                  className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:border-indigo-500"
                />
              </div>
              <div className="flex items-center space-x-2.5 bg-indigo-50/30 p-2.5 rounded-xl border border-indigo-100/30">
                <AlertCircle className="h-4 w-4 text-indigo-500 shrink-0" />
                <p className="text-[10px] text-indigo-800 font-medium">Use the radio dials on the left to indicate which option contains the correct answer.</p>
              </div>
            </div>

          </div>
        ))}
      </div>

    </form>
  );
}
