import React, { useState } from 'react';
import {
  X,
  Video,
  Calendar,
  Clock,
  CheckCircle2,
  Download,
  Bot,
  UserCheck,
} from 'lucide-react';
import type { LiveClass } from '../types';

interface LiveClassModalProps {
  liveClass: LiveClass;
  isSignedIn: boolean;
  onClose: () => void;
  onAskAIToPrepare: (topic: string) => void;
  onMarkAttended: (liveClass: LiveClass) => Promise<void>;
  onSignInPrompt: () => void;
}

export const LiveClassModal: React.FC<LiveClassModalProps> = ({
  liveClass,
  isSignedIn,
  onClose,
  onAskAIToPrepare,
  onMarkAttended,
  onSignInPrompt,
}) => {
  const [attended, setAttended] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleDownloadICS = () => {
    const now = new Date();
    const start = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const end = new Date(now.getTime() + liveClass.durationMinutes * 60000)
      .toISOString()
      .replace(/[-:]/g, '')
      .split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `SUMMARY:${liveClass.title}`,
      `DESCRIPTION:${liveClass.subjectName} with ${liveClass.teacherName} (${liveClass.ageGroup} yrs)`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${liveClass.id}-session.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAttendance = async () => {
    if (!isSignedIn) {
      onSignInPrompt();
      return;
    }
    setBusy(true);
    try {
      await onMarkAttended(liveClass);
      setAttended(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={liveClass.title}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-2xl w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[var(--brand-accent-ink)] capitalize">
              {liveClass.status} · {liveClass.subjectName} · {liveClass.ageGroup} yrs
            </div>
            <h3 className="text-xl font-semibold text-[var(--brand-primary-ink)] font-display mt-1">
              {liveClass.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close session room"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Interactive Classroom Preview Banner */}
          <div className="p-6 rounded-xl bg-slate-900 dark:bg-slate-950 text-white border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Video className="w-4 h-4 text-[var(--brand-accent)]" />
                {liveClass.status === 'live'
                  ? 'Live Interactive Classroom Open'
                  : liveClass.status === 'recorded'
                    ? 'On-Demand Recorded Lecture Room'
                    : 'Scheduled Upcoming Session'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {liveClass.durationMinutes} min
              </span>
            </div>
            <div className="text-sm text-slate-200">
              Mentor: <span className="font-semibold text-white">{liveClass.teacherName}</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{liveClass.scheduledTime}</span>
            </div>
          </div>

          {/* Session Agenda & Preparation */}
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="text-xs font-semibold text-[var(--brand-primary-ink)]">
              Session Flow & Preparation Notes
            </div>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              <li>1. Opening reflection and core concept introduction ({Math.round(liveClass.durationMinutes * 0.3)} min)</li>
              <li>2. Guided demonstration, Q&A inquiry, and live practice ({Math.round(liveClass.durationMinutes * 0.5)} min)</li>
              <li>3. Take-home challenge & portfolio milestone review ({Math.round(liveClass.durationMinutes * 0.2)} min)</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={busy || attended}
              onClick={handleAttendance}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] disabled:opacity-60 transition-colors"
            >
              {attended ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Attendance Logged (+25 XP)
                </>
              ) : (
                <>
                  <UserCheck className="w-3.5 h-3.5" />
                  {isSignedIn ? 'Check In & Earn +25 XP' : 'Sign In to Check In'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadICS}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Add to Calendar (.ics)
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onAskAIToPrepare(
                  `Prepare me for the class "${liveClass.title}" (${liveClass.subjectName}) with 3 key questions and background context.`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--brand-accent-ink)] bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
            >
              <Bot className="w-3.5 h-3.5" />
              Prep with AI Mentor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
