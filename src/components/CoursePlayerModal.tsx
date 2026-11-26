import React, { useEffect, useState } from 'react';
import {
  X,
  PlayCircle,
  FileText,
  CheckCircle2,
  Award,
  ExternalLink,
  Clock,
  Bot,
  Save,
} from 'lucide-react';
import type { Course, Enrollment, Lesson } from '../types';

interface CoursePlayerModalProps {
  course: Course;
  lessons: Lesson[];
  enrollment?: Enrollment;
  isSignedIn: boolean;
  onClose: () => void;
  onEnroll: (course: Course) => Promise<void>;
  onCompleteLesson: (course: Course, nextCompletedCount: number, totalLessons: number) => Promise<void>;
  onSignInPrompt: () => void;
  onAskAIForLesson?: (topic: string, mode: 'explain' | 'quiz') => void;
  onViewCompletionCertificate?: (course: Course) => void;
}

export const CoursePlayerModal: React.FC<CoursePlayerModalProps> = ({
  course,
  lessons,
  enrollment,
  isSignedIn,
  onClose,
  onEnroll,
  onCompleteLesson,
  onSignInPrompt,
  onAskAIForLesson,
  onViewCompletionCertificate,
}) => {
  const sortedLessons = [...lessons].sort((a, b) => a.orderIndex - b.orderIndex);
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);

  const notesKey = `gurukul_course_notes_${course.id}`;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(notesKey);
      if (saved) setNotes(saved);
    } catch {
      // Ignore storage errors
    }
  }, [notesKey]);

  const handleSaveNotes = () => {
    try {
      localStorage.setItem(notesKey, notes);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 1500);
    } catch {
      // Ignore storage errors
    }
  };

  const activeLesson = sortedLessons[activeLessonIdx];
  const completedCount = enrollment?.completedLessonsCount ?? 0;

  const handleEnroll = async () => {
    if (!isSignedIn) {
      onSignInPrompt();
      return;
    }
    setBusy(true);
    try {
      await onEnroll(course);
    } finally {
      setBusy(false);
    }
  };

  const handleMarkDone = async (idx: number) => {
    if (!isSignedIn) {
      onSignInPrompt();
      return;
    }
    setBusy(true);
    try {
      const targetCount = Math.max(completedCount, idx + 1);
      await onCompleteLesson(course, targetCount, Math.max(sortedLessons.length, 1));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={course.title}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {course.ageGroup} yrs · {course.level} · {course.durationHours} hrs · {course.instructorName}
            </div>
            <h3 className="text-xl font-semibold text-[var(--brand-primary-ink)] font-display mt-1">
              {course.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close course viewer"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Lesson list */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-5 space-y-3 bg-slate-50/70 dark:bg-slate-950/50">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Course Lessons ({sortedLessons.length})
              </h4>
              {enrollment && (
                <span className="text-xs font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-medium">
                  {enrollment.progressPercent}% Complete
                </span>
              )}
            </div>

            {sortedLessons.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                Curriculum syllabus overview is available. Lessons can be added by an Administrator or Content Creator.
              </p>
            ) : (
              <div className="space-y-2">
                {sortedLessons.map((lesson, idx) => {
                  const isDone = idx < completedCount;
                  const isActive = idx === activeLessonIdx;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => setActiveLessonIdx(idx)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        isActive
                          ? 'bg-white dark:bg-slate-900 border-[var(--brand-primary)] text-[var(--brand-primary-ink)]'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-medium leading-snug">{lesson.title}</span>
                        {isDone && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="capitalize">{lesson.lessonType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{lesson.durationMinutes} min</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Active Lesson / Course Overview */}
          <div className="lg:col-span-7 p-6 space-y-5">
            {!enrollment ? (
              <div className="p-4 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    Enroll to track progress & earn XP
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Save completed lessons, attendance, and certificate eligibility to your profile.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleEnroll}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-accent)] rounded-lg hover:bg-[var(--brand-accent-hover)] transition-colors whitespace-nowrap shrink-0"
                >
                  {isSignedIn ? 'Enroll Now' : 'Sign In to Enroll'}
                </button>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-lg flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
                  <Award className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>
                    Enrolled · Progress {enrollment.progressPercent}% · Quiz Score {enrollment.quizScore}%
                  </span>
                </div>
                {enrollment.progressPercent >= 100 && onViewCompletionCertificate ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewCompletionCertificate(course);
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors whitespace-nowrap"
                  >
                    View Certificate
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 capitalize">
                    {enrollment.status}
                  </span>
                )}
              </div>
            )}

            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                Course Description
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                {course.description}
              </p>
              {course.syllabusSummary && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  {course.syllabusSummary}
                </p>
              )}
            </div>

            {activeLesson && (
              <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--brand-primary-ink)] capitalize">
                    {activeLesson.lessonType === 'video' ? (
                      <PlayCircle className="w-4 h-4 text-[var(--brand-accent-ink)]" />
                    ) : (
                      <FileText className="w-4 h-4 text-[var(--brand-primary-ink)]" />
                    )}
                    {activeLesson.lessonType} Lesson
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {activeLesson.durationMinutes} min
                  </span>
                </div>

                <h5 className="text-base font-semibold text-slate-900 dark:text-white">
                  {activeLesson.title}
                </h5>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeLesson.contentSummary}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  {activeLesson.resourceUrl && (
                    <a
                      href={activeLesson.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Study Material / PDF
                    </a>
                  )}

                  {enrollment && (
                    <button
                      type="button"
                      disabled={busy || activeLessonIdx < completedCount}
                      onClick={() => handleMarkDone(activeLessonIdx)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {activeLessonIdx < completedCount
                        ? 'Lesson Completed'
                        : 'Mark Lesson Complete (+50 XP)'}
                    </button>
                  )}

                  {onAskAIForLesson && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onAskAIForLesson(
                          `Quiz me or explain deeply: "${activeLesson.title}" from "${course.title}"`,
                          activeLesson.lessonType === 'quiz' ? 'quiz' : 'explain'
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--brand-accent-ink)] bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      {activeLesson.lessonType === 'quiz'
                        ? 'Launch AI Practice Quiz'
                        : 'Ask AI Mentor'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Personal Study Notes */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="course-notes-area"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Personal Study Notes (Saved on this device)
                </label>
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary-ink)] hover:underline"
                >
                  <Save className="w-3 h-3" />
                  {notesSaved ? 'Saved!' : 'Save Notes'}
                </button>
              </div>
              <textarea
                id="course-notes-area"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write key formulas, Sanskrit verses, or questions for your mentor..."
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
