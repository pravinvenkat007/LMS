import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, HelpCircle, ArrowRight, ArrowLeft, RefreshCw, Award, Loader } from 'lucide-react';
import { Quiz, Question } from '../types';

interface QuizPlayerProps {
  quiz: Quiz;
  userEmail: string;
  userName: string;
  onQuizSubmitSuccess: (result: { score: number; passed: boolean; certificate: any | null }) => void;
  onClose: () => void;
}

export default function QuizPlayer({ quiz, userEmail, userName, onQuizSubmitSuccess, onClose }: QuizPlayerProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [questionId: string]: number }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
    totalCount: number;
    certificate: any | null;
  } | null>(null);

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (quizResult) return; // Can't change answers after submission
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const isAllAnswered = quiz.questions.every(q => typeof selectedAnswers[q.id] === 'number');

  const handleSubmit = async () => {
    if (!isAllAnswered) return;
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/courses/${quiz.courseId}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          userName: userName,
          answers: selectedAnswers
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Submission failed");

      setQuizResult(data);
      onQuizSubmitSuccess(data);
    } catch (err) {
      console.error(err);
      alert("Failed to submit quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setCurrentQuestionIndex(0);
    setQuizResult(null);
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 md:p-8 shadow-sm">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between border-b border-gray-50 pb-4 mb-6">
        <div>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600 uppercase tracking-wide">
            Final Certification Quiz
          </span>
          <h3 className="mt-1 text-lg font-bold text-gray-900">{quiz.title}</h3>
        </div>
        <button 
          onClick={onClose}
          className="text-xs font-semibold text-gray-500 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition"
        >
          Back to Course
        </button>
      </div>

      {quizResult ? (
        /* QUIZ SCORE SCREEN */
        <div className="space-y-6">
          <div className={`rounded-2xl p-6 text-center border ${
            quizResult.passed 
              ? 'bg-emerald-50 border-emerald-100 text-emerald-900' 
              : 'bg-rose-50 border-rose-100 text-rose-900'
          }`}>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white mb-4 shadow-sm">
              {quizResult.passed ? (
                <Award className="h-7 w-7 text-emerald-600 animate-bounce" />
              ) : (
                <AlertCircle className="h-7 w-7 text-rose-600" />
              )}
            </div>
            <h4 className="text-xl font-extrabold">
              {quizResult.passed ? "Congratulations! You Passed!" : "Practice Makes Perfect!"}
            </h4>
            <p className="mt-1 text-sm opacity-90">
              You scored <strong className="text-lg">{quizResult.score}%</strong> ({quizResult.correctCount} of {quizResult.totalCount} correct)
            </p>
            <p className="mt-3 text-xs opacity-75">
              {quizResult.passed 
                ? "Excellent score! Your official diploma has been registered and is ready below." 
                : "You need 80% or higher to earn your official certificate of completion."}
            </p>
          </div>

          {/* Detailed Question Answers Explanations */}
          <div className="space-y-4">
            <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Review Answers</h5>
            {quiz.questions.map((q, idx) => {
              const userAnsIdx = selectedAnswers[q.id];
              const isCorrect = userAnsIdx === q.correctAnswerIndex;
              return (
                <div key={q.id} className="rounded-xl border border-gray-100 p-4 space-y-2 text-xs">
                  <div className="flex items-start space-x-2">
                    <span className="font-bold text-gray-400 mt-0.5">{idx + 1}.</span>
                    <p className="font-semibold text-gray-950">{q.text}</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-4 pt-1.5">
                    {q.options.map((opt, oIdx) => {
                      const isOptionSelected = userAnsIdx === oIdx;
                      const isOptionCorrect = q.correctAnswerIndex === oIdx;
                      let badgeStyle = "bg-gray-50 text-gray-600 border border-gray-100";
                      
                      if (isOptionCorrect) {
                        badgeStyle = "bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium";
                      } else if (isOptionSelected && !isCorrect) {
                        badgeStyle = "bg-rose-50 text-rose-700 border border-rose-200";
                      }

                      return (
                        <div key={oIdx} className={`px-3 py-2 rounded-lg text-[11px] ${badgeStyle}`}>
                          {opt} {isOptionSelected && " (Your Answer)"} {isOptionCorrect && " ✓"}
                        </div>
                      );
                    })}
                  </div>
                  <p className="pl-4 text-[10px] text-gray-500 italic mt-2 bg-gray-50 p-2 rounded-lg">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex space-x-3 pt-4 border-t border-gray-100">
            {!quizResult.passed && (
              <button
                onClick={handleRetry}
                className="flex-1 flex items-center justify-center space-x-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 py-3 text-xs font-bold text-gray-700 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Try Again</span>
              </button>
            )}
            {quizResult.passed && quizResult.certificate && (
              <div className="w-full text-center p-3 border border-emerald-100 bg-emerald-50/50 rounded-xl">
                <span className="text-xs text-emerald-800 font-semibold">Your Certificate of Completion is ready below!</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ACTIVE QUESTION SCREEN */
        <div className="space-y-6">
          {/* Question Indicator */}
          <div className="flex items-center justify-between text-xs font-medium text-gray-400">
            <span>Question {currentQuestionIndex + 1} of {quiz.questions.length}</span>
            <span className="font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">
              {Math.round(((currentQuestionIndex + 1) / quiz.questions.length) * 100)}% Complete
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-600 transition-all duration-300" 
              style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}
            />
          </div>

          {/* Question Text */}
          <div className="space-y-4">
            <h4 className="text-base font-bold text-gray-900 leading-snug">
              {currentQuestion.text}
            </h4>

            {/* Answer Options list */}
            <div className="grid grid-cols-1 gap-2.5">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswers[currentQuestion.id] === index;
                return (
                  <button
                    key={index}
                    onClick={() => handleSelectOption(currentQuestion.id, index)}
                    className={`w-full text-left rounded-xl border p-4 text-xs font-medium transition-all duration-150 flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 font-semibold'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300'
                    }`}
                  >
                    <span>{option}</span>
                    <span className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${
                      isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300 bg-white'
                    }`}>
                      {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Buttons Row */}
          <div className="flex items-center justify-between pt-5 border-t border-gray-50">
            <button
              onClick={handlePrev}
              disabled={currentQuestionIndex === 0}
              className="flex items-center space-x-1.5 rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:hover:bg-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>

            {currentQuestionIndex < quiz.questions.length - 1 ? (
              <button
                onClick={handleNext}
                disabled={typeof selectedAnswers[currentQuestion.id] !== 'number'}
                className="flex items-center space-x-1.5 rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-black disabled:opacity-30 cursor-pointer animate-fade"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!isAllAnswered || isSubmitting}
                className="flex items-center space-x-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-100 disabled:opacity-30 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader className="h-3.5 w-3.5 animate-spin" />
                    <span>Grading Paper...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Submit Quiz</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
