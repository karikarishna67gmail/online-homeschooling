import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Home,
  Briefcase,
  Trophy,
  Flame,
  Compass,
  Cpu,
  Target,
  Sprout,
  Library,
  BookOpen,
  Bot,
  Shield,
  Plus,
  Trash2,
  CheckCircle2,
  Award,
  Search,
  Sparkles,
  Loader2,
  UserCheck,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  Bookmark,
  Video,
  Calculator,
  Store,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AGE_GROUPS,
  ROLE_META,
  type AgeGroup,
  type AISession,
  type BusinessProject,
  type Certificate,
  type ColorPaletteId,
  type Course,
  type Enrollment,
  type HomeschoolPlan,
  type LeaderboardEntry,
  type LearningCategory,
  type LearningSubject,
  type Lesson,
  type LiveClass,
  type ParentalControlMode,
  type SportsLog,
  type ThemeMode,
  type UserProfile,
  type UserRole,
  type WorkspaceSection,
} from '../types';
import { LIBRARY_RESOURCES, SHASTRA_ENTRIES } from '../data/curriculumSeed';
import { AIAssistantPanel, type AIPrefillRequest } from './AIAssistantPanel';
import { AdminPanel } from './AdminPanel';
import { ThemeSwitcher } from './ThemeSwitcher';

interface WorkspaceProps {
  activeSection: WorkspaceSection;
  setActiveSection: (s: WorkspaceSection) => void;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  categories: LearningCategory[];
  subjects: LearningSubject[];
  courses: Course[];
  lessons: Lesson[];
  liveClasses: LiveClass[];
  enrollments: Enrollment[];
  homeschoolPlans: HomeschoolPlan[];
  businessProjects: BusinessProject[];
  sportsLogs: SportsLog[];
  certificates: Certificate[];
  leaderboard: LeaderboardEntry[];
  usersList: UserProfile[];
  savedAISessions: AISession[];
  themeMode: ThemeMode;
  colorPalette: ColorPaletteId;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onChangePalette: (palette: ColorPaletteId) => void;
  onSignIn: () => void;
  onOpenCourse: (course: Course) => void;
  onOpenLiveClass: (liveClass: LiveClass) => void;
  onOpenCertificate: (cert: Certificate | null) => void;
  aiPrefill: AIPrefillRequest | null;
  onRequestAI: (text: string, mode?: 'explain' | 'study_plan' | 'quiz' | 'chat') => void;
  onUpdateProfileSettings: (updates: Partial<UserProfile>) => Promise<void>;
  onSaveAISession: (session: Omit<AISession, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
}

const fieldCls =
  'px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500';

export const Workspace: React.FC<WorkspaceProps> = ({
  activeSection,
  setActiveSection,
  userProfile,
  isAdmin,
  categories,
  subjects,
  courses,
  lessons,
  liveClasses,
  enrollments,
  homeschoolPlans,
  businessProjects,
  sportsLogs,
  certificates,
  leaderboard,
  usersList,
  savedAISessions,
  themeMode,
  colorPalette,
  onChangeThemeMode,
  onChangePalette,
  onSignIn,
  onOpenCourse,
  onOpenLiveClass,
  onOpenCertificate,
  aiPrefill,
  onRequestAI,
  onUpdateProfileSettings,
  onSaveAISession,
}) => {
  // Active dashboard role perspective (Admins can preview all 9 roles)
  const [previewRole, setPreviewRole] = useState<UserRole>(userProfile?.role || 'student');
  const effectiveRole: UserRole = isAdmin ? previewRole : userProfile?.role || previewRole;

  // Profile display name edit
  const [editingName, setEditingName] = useState(userProfile?.displayName || '');
  React.useEffect(() => {
    if (userProfile?.displayName) setEditingName(userProfile.displayName);
  }, [userProfile?.displayName]);

  // Homeschool form + weekly assignments
  const [hsChildName, setHsChildName] = useState('');
  const [hsAge, setHsAge] = useState<AgeGroup>('9-11');
  const [hsGrade, setHsGrade] = useState('Grade 4');
  const [hsHours, setHsHours] = useState(4);
  const [hsFocus, setHsFocus] = useState('Mathematics, Sanskrit, Organic Gardening');
  const [hsSchedule, setHsSchedule] = useState(
    'Morning: Yoga + Math · Midday: Reading & Science Lab · Afternoon: Art & Cricket'
  );
  const [hsGeneratingAI, setHsGeneratingAI] = useState(false);
  const [hsNewTask, setHsNewTask] = useState('');
  const [hsTasks, setHsTasks] = useState<{ id: string; text: string; done: boolean }[]>(() => {
    try {
      const saved = localStorage.getItem('gurukul_hs_tasks');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage error
    }
    return [
      { id: 't1', text: 'Sulba Geometry 3-4-5 rope measurement exercise', done: false },
      { id: 't2', text: 'Recite Taittiriya Upanishad 1.11 shloka with family', done: true },
      { id: 't3', text: 'Record 7-day kitchen herb soil moisture observation', done: false },
    ];
  });

  React.useEffect(() => {
    try {
      localStorage.setItem('gurukul_hs_tasks', JSON.stringify(hsTasks));
    } catch {
      // Ignore storage error
    }
  }, [hsTasks]);

  // Business Lab form + unit economics calculator
  const [bizName, setBizName] = useState('');
  const [bizCategory, setBizCategory] = useState('Eco-Friendly Products');
  const [bizProblem, setBizProblem] = useState('');
  const [bizCustomers, setBizCustomers] = useState('');
  const [bizBudget, setBizBudget] = useState(1500);
  const [calcSellPrice, setCalcSellPrice] = useState(120);
  const [calcUnitCost, setCalcUnitCost] = useState(55);
  const [calcFixedSeed, setCalcFixedSeed] = useState(1300);
  const [calcTargetUnits, setCalcTargetUnits] = useState(40);

  // Sports Academy form + Pranayama guided breathing timer
  const [sportName, setSportName] = useState('Archery');
  const [sportMins, setSportMins] = useState(45);
  const [sportDrill, setSportDrill] = useState('');
  const [sportMetric, setSportMetric] = useState('');
  const [breathPattern, setBreathPattern] = useState<'nadi' | 'box'>('nadi');
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathSeconds, setBreathSeconds] = useState(0);

  React.useEffect(() => {
    if (!breathRunning) return;
    const timer = window.setInterval(() => {
      setBreathSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathRunning]);

  // Sanskrit Varnamala explorer & bookmarks
  const [selectedVarnaIdx, setSelectedVarnaIdx] = useState(0);
  const [bookmarkedShastras, setBookmarkedShastras] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('gurukul_bookmarked_shastras');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Innovation Lab interactive simulation state
  const [sideA, setSideA] = useState(3);
  const [sideB, setSideB] = useState(4);
  const [soilMoisture, setSoilMoisture] = useState(38);
  const [moistureThreshold, setMoistureThreshold] = useState(45);

  // Career Path aptitude assessment state
  const [careerAnswers, setCareerAnswers] = useState<Record<number, string>>({});

  // LMS & Library filter state
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCat, setCatalogCat] = useState('all');
  const [librarySearch, setLibrarySearch] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const diagonalC = Math.sqrt(sideA * sideA + sideB * sideB);
  const isIrrigationActive = soilMoisture < moistureThreshold;

  const myLeaderboardEntry = useMemo(() => {
    if (!userProfile) return null;
    return leaderboard.find((l) => l.uid === userProfile.uid) || null;
  }, [leaderboard, userProfile]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (catalogCat !== 'all' && c.categoryId !== catalogCat) return false;
      if (catalogSearch.trim()) {
        const q = catalogSearch.toLowerCase();
        return (
          c.title.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.instructorName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [courses, catalogCat, catalogSearch]);

  const filteredLibrary = useMemo(() => {
    if (!librarySearch.trim()) return LIBRARY_RESOURCES;
    const q = librarySearch.toLowerCase();
    return LIBRARY_RESOURCES.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q)
    );
  }, [librarySearch]);

  const careerRecommendation = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(careerAnswers).forEach((val) => {
      counts[val] = (counts[val] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] || null;
  }, [careerAnswers]);

  const navItems: {
    id: WorkspaceSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'my-gurukul', label: 'My Gurukul', icon: LayoutDashboard },
    { id: 'lms-catalog', label: 'Courses & Live LMS', icon: BookOpen },
    { id: 'ai-assistant', label: 'AI Learning Assistant', icon: Bot },
    { id: 'my-homeschool', label: 'My Homeschool', icon: Home },
    { id: 'my-business-lab', label: 'My Business Lab', icon: Briefcase },
    { id: 'my-sports-academy', label: 'My Sports Academy', icon: Trophy },
    { id: 'my-sanskrit-shastra', label: 'My Sanskrit & Shastra', icon: Flame },
    { id: 'my-skill-academy', label: 'My Skill Academy', icon: Compass },
    { id: 'my-innovation-lab', label: 'My Innovation Lab', icon: Cpu },
    { id: 'my-career-path', label: 'My Career Path', icon: Target },
    { id: 'my-life-academy', label: 'My Life Academy', icon: Sprout },
    { id: 'bharat-library', label: 'Bharat Knowledge Library', icon: Library },
    ...(isAdmin ? [{ id: 'admin-panel' as const, label: 'Admin Panel', icon: Shield }] : []),
  ];

  const handleGenerateAIHomeschoolPlan = async () => {
    setHsGeneratingAI(true);
    try {
      const resp = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'study_plan',
          ageGroup: hsAge,
          language: userProfile?.preferredLanguage || 'English',
          parentalControlMode: userProfile?.parentalControlMode || 'guided_explorer',
          prompt: `Create a concise 5-day homeschool weekly schedule for ${
            hsChildName || 'a student'
          } (${hsGrade}, ${hsHours} hours/day) focusing on: ${hsFocus}.`,
        }),
      });
      const data = await resp.json();
      if (data.text) {
        setHsSchedule(data.text.slice(0, 1450));
      }
    } finally {
      setHsGeneratingAI(false);
    }
  };

  const handleCreateHomeschoolPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) {
      onSignIn();
      return;
    }
    if (!hsChildName.trim()) return;
    const focusList = hsFocus
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
    try {
      await addDoc(collection(db, 'homeschoolPlans'), {
        ownerId: userProfile.uid,
        childName: hsChildName.trim().slice(0, 100),
        ageGroup: hsAge,
        gradeLabel: hsGrade.trim().slice(0, 60),
        focusAreas: focusList.length > 0 ? focusList : ['Holistic Studies'],
        dailyHours: Math.max(0.5, Math.min(12, Number(hsHours) || 3)),
        weeklyScheduleText: hsSchedule.trim().slice(0, 1500),
        portfolioCount: 0,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setHsChildName('');
      setActionMsg('Saved homeschool plan to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'homeschoolPlans');
    }
  };

  const handleCreateBusinessProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) {
      onSignIn();
      return;
    }
    if (!bizName.trim()) return;
    try {
      await addDoc(collection(db, 'businessProjects'), {
        ownerId: userProfile.uid,
        ventureName: bizName.trim().slice(0, 120),
        category: bizCategory.trim().slice(0, 80),
        problemSolved: (bizProblem.trim() || 'Community sustainability challenge').slice(0, 500),
        targetCustomers: (bizCustomers.trim() || 'Local families and students').slice(0, 200),
        budgetInr: Math.max(0, Math.min(10000000, Number(bizBudget) || 500)),
        revenueInr: 0,
        stage: 'idea',
        mentorFeedback: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setBizName('');
      setBizProblem('');
      setBizCustomers('');
      setActionMsg('Created new student venture in My Business Lab.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'businessProjects');
    }
  };

  const handleCreateSportsLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) {
      onSignIn();
      return;
    }
    try {
      await addDoc(collection(db, 'sportsLogs'), {
        userId: userProfile.uid,
        sportName: sportName.trim().slice(0, 80),
        sessionMinutes: Math.max(5, Math.min(360, Number(sportMins) || 30)),
        drillFocus: (sportDrill.trim() || 'Technique, breath control & agility').slice(0, 200),
        fitnessMetric: (sportMetric.trim() || 'Completed full session').slice(0, 120),
        coachFeedback: '',
        loggedDate: new Date().toISOString().slice(0, 10),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSportDrill('');
      setSportMetric('');
      setActionMsg('Logged athletic training session to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'sportsLogs');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/70 dark:bg-slate-950 transition-colors">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            {userProfile ? (
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Signed in as</div>
                <div className="text-sm font-semibold text-[var(--brand-primary-ink)] truncate">
                  {userProfile.displayName}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {ROLE_META[effectiveRole].label} · {userProfile.ageGroup} yrs
                </div>
              </div>
            ) : (
              <div>
                <div className="text-sm font-semibold text-[var(--brand-primary-ink)]">
                  Guest Preview Mode
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  Sign in with Google to save progress, homeschool plans, and ventures.
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="mt-3 w-full px-3 py-2 text-xs font-semibold text-white bg-[var(--brand-accent)] rounded-lg hover:bg-[var(--brand-accent-hover)] transition-colors"
                >
                  Sign In with Google
                </button>
              </div>
            )}

            {/* Role Switcher (Full 9-Role Preview for Admins & Guests; Assigned Role for Learners) */}
            {(isAdmin || !userProfile) && (
              <label className="block pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  {isAdmin ? 'Switch Role Dashboard (9 Roles)' : 'Preview Role Dashboard'}
                </span>
                <select
                  value={effectiveRole}
                  onChange={(e) => setPreviewRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
                >
                  {(Object.keys(ROLE_META) as UserRole[]).map((roleKey) => (
                    <option key={roleKey} value={roleKey}>
                      {ROLE_META[roleKey].label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* Mobile horizontal quick-switch academy strip */}
          <div
            aria-label="Mobile academy selector"
            className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <nav
            aria-label="Academy sections"
            className="hidden lg:block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2 space-y-0.5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors text-left ${
                    isActive
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace Content */}
        <main className="lg:col-span-9 space-y-6">
          {actionMsg && (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 rounded-lg text-xs text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                {actionMsg}
              </span>
              <button
                type="button"
                onClick={() => setActionMsg('')}
                className="text-emerald-800 dark:text-emerald-300 font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* 1. MY GURUKUL (Role-based Personalized Dashboard) */}
          {activeSection === 'my-gurukul' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-[var(--brand-accent-ink)]">
                      {ROLE_META[effectiveRole].label} Workspace
                    </div>
                    <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display mt-1">
                      Welcome to My Gurukul
                      {userProfile ? `, ${userProfile.displayName}` : ''}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      {ROLE_META[effectiveRole].summary}
                    </p>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setActiveSection('admin-panel')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] whitespace-nowrap shrink-0 transition-colors"
                    >
                      Open Admin Panel
                    </button>
                  )}
                </div>

                {/* Role Permissions Strip */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {ROLE_META[effectiveRole].permissions.map((perm) => (
                    <div
                      key={perm}
                      className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[var(--brand-primary-ink)] shrink-0" />
                      <span className="truncate">{perm}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gamification & Progress Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Learning Points</div>
                  <div className="text-2xl font-bold text-[var(--brand-primary-ink)] font-mono tabular-nums mt-1">
                    {myLeaderboardEntry?.points ?? 150}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Daily Learning Streak
                  </div>
                  <div className="text-2xl font-bold text-[var(--brand-accent-ink)] font-mono tabular-nums mt-1">
                    {myLeaderboardEntry?.streakDays ?? 1} days
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Enrolled Courses</div>
                  <div className="text-2xl font-bold text-[var(--brand-primary-ink)] font-mono tabular-nums mt-1">
                    {enrollments.length}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Certificates Earned
                  </div>
                  <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums mt-1">
                    {certificates.filter((c) => c.status === 'issued').length}
                  </div>
                </div>
              </div>

              {/* Role-Specific Operational Console */}
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                      {ROLE_META[effectiveRole].label} Action Center
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Tools and live insights tailored for your selected workspace role.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCertificate(certificates[0] || null)}
                    className="px-3.5 py-2 text-xs font-semibold text-[var(--brand-primary-ink)] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-[var(--brand-primary)] transition-colors whitespace-nowrap shrink-0"
                  >
                    Verify Certificate Code
                  </button>
                </div>

                {effectiveRole === 'parent' || effectiveRole === 'homeschool_family' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-slate-500 dark:text-slate-400">Active Homeschool Plans</div>
                      <div className="text-lg font-bold font-mono tabular-nums text-[var(--brand-primary-ink)] mt-1">
                        {homeschoolPlans.filter((p) => p.status === 'active').length}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('my-homeschool')}
                        className="mt-2 font-semibold text-[var(--brand-accent-ink)] hover:underline"
                      >
                        Open Schedule & Tasks →
                      </button>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-slate-500 dark:text-slate-400">AI Safety Guardrail</div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 capitalize">
                        {(userProfile?.parentalControlMode || 'guided_explorer').replace(/_/g, ' ')}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('ai-assistant')}
                        className="mt-2 font-semibold text-[var(--brand-accent-ink)] hover:underline"
                      >
                        Review AI Sessions ({savedAISessions.length}) →
                      </button>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-slate-500 dark:text-slate-400">Subscription Tier</div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 capitalize">
                        {(userProfile?.subscriptionTier || 'free_community').replace(/_/g, ' ')}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 mt-2">
                        Parental controls active
                      </div>
                    </div>
                  </div>
                ) : effectiveRole === 'sports_coach' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-slate-500 dark:text-slate-400">Logged Training Time</div>
                      <div className="text-lg font-bold font-mono tabular-nums text-[var(--brand-primary-ink)] mt-1">
                        {sportsLogs.reduce((acc, s) => acc + s.sessionMinutes, 0)} min
                      </div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-slate-500 dark:text-slate-400">Sessions Recorded</div>
                      <div className="text-lg font-bold font-mono tabular-nums text-[var(--brand-primary-ink)] mt-1">
                        {sportsLogs.length}
                      </div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center justify-between">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Pranayama & Drills
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveSection('my-sports-academy')}
                        className="font-semibold text-[var(--brand-accent-ink)] hover:underline"
                      >
                        Open Academy →
                      </button>
                    </div>
                  </div>
                ) : effectiveRole === 'entrepreneurship_mentor' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-slate-500 dark:text-slate-400">Ventures Active</div>
                      <div className="text-lg font-bold font-mono tabular-nums text-[var(--brand-primary-ink)] mt-1">
                        {businessProjects.length}
                      </div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-slate-500 dark:text-slate-400">Combined Venture Revenue</div>
                      <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
                        ₹{businessProjects.reduce((acc, b) => acc + b.revenueInr, 0).toLocaleString()}
                      </div>
                    </div>
                    <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center justify-between">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Unit Economics & Marketplace
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveSection('my-business-lab')}
                        className="font-semibold text-[var(--brand-accent-ink)] hover:underline"
                      >
                        Open Business Lab →
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setActiveSection('lms-catalog')}
                      className="px-3.5 py-2 font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                    >
                      Browse {courses.length} Courses & {liveClasses.length} Live Sessions
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestAI(
                          'Create today’s 60-minute balanced study & skill session for me.',
                          'study_plan'
                        )
                      }
                      className="px-3.5 py-2 font-semibold text-[var(--brand-primary-ink)] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-[var(--brand-primary)] transition-colors"
                    >
                      Generate Today’s AI Study Plan
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('my-sanskrit-shastra')}
                      className="px-3.5 py-2 font-semibold text-[var(--brand-accent-ink)] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-[var(--brand-accent)] transition-colors"
                    >
                      Practice Sanskrit Varnamala
                    </button>
                  </div>
                )}
              </div>

              {/* Appearance & Theme Customization */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
                <div>
                  <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                    Appearance & Color Theme
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Switch between Light and Dark mode or select from 6 curated Gurukul color palettes.
                  </p>
                </div>
                <ThemeSwitcher
                  themeMode={themeMode}
                  colorPalette={colorPalette}
                  onChangeThemeMode={onChangeThemeMode}
                  onChangePalette={onChangePalette}
                  variant="inline"
                />
              </div>

              {/* Parental Controls & Profile Preferences */}
              {userProfile && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                      Learner Settings & Parental Controls
                    </h3>
                    <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                      Plan: {userProfile.subscriptionTier.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <label className="block">
                      <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Learner / Display Name
                      </span>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          maxLength={120}
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (editingName.trim()) {
                              onUpdateProfileSettings({ displayName: editingName.trim() });
                              setActionMsg('Updated learner display name.');
                            }
                          }}
                          className="px-2.5 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] shrink-0"
                        >
                          Save
                        </button>
                      </div>
                    </label>
                    <label className="block">
                      <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Age Band
                      </span>
                      <select
                        value={userProfile.ageGroup}
                        onChange={(e) =>
                          onUpdateProfileSettings({ ageGroup: e.target.value as AgeGroup })
                        }
                        className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      >
                        {AGE_GROUPS.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.title} ({g.label})
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Preferred Language
                      </span>
                      <select
                        value={userProfile.preferredLanguage}
                        onChange={(e) =>
                          onUpdateProfileSettings({ preferredLanguage: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      >
                        {['English', 'Hindi', 'Sanskrit', 'Telugu', 'Tamil', 'Marathi'].map(
                          (l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          )
                        )}
                      </select>
                    </label>
                    <label className="block">
                      <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        AI Safety Mode
                      </span>
                      <select
                        value={userProfile.parentalControlMode}
                        onChange={(e) =>
                          onUpdateProfileSettings({
                            parentalControlMode: e.target.value as ParentalControlMode,
                          })
                        }
                        className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      >
                        <option value="strict_child_safe">Strict Child-Safe</option>
                        <option value="guided_explorer">Guided Explorer</option>
                        <option value="young_entrepreneur">Young Entrepreneur</option>
                      </select>
                    </label>
                  </div>
                </div>
              )}

              {/* Active Enrollments */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                    Active Courses & Progress
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveSection('lms-catalog')}
                    className="text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
                  >
                    Browse All Courses
                  </button>
                </div>
                {enrollments.length === 0 ? (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    No active course enrollments yet. Open the LMS Catalog to start your first
                    course.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {enrollments.map((enr) => {
                      const courseObj = courses.find((c) => c.id === enr.courseId);
                      return (
                        <div
                          key={enr.id}
                          className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {enr.courseTitle}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                              Progress: {enr.progressPercent}% · Lessons: {enr.completedLessonsCount}{' '}
                              · Attendance: {enr.attendancePercent}%
                              {enr.teacherFeedback ? ` · Note: ${enr.teacherFeedback}` : ''}
                            </div>
                          </div>
                          {courseObj && (
                            <button
                              type="button"
                              onClick={() => onOpenCourse(courseObj)}
                              className="px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary-ink)] bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                            >
                              Continue Learning
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. LMS CATALOG & LIVE CLASSES */}
          {activeSection === 'lms-catalog' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                      LMS Course Catalog & Live Classes
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                      Browse structured video lessons, PDF study materials, quizzes, and live
                      sessions across all 10 domains.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder="Search courses..."
                        className="pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      />
                    </div>
                    <select
                      value={catalogCat}
                      onChange={(e) => setCatalogCat(e.target.value)}
                      className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    >
                      <option value="all">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {filteredCourses.map((c) => {
                    const count = lessons.filter((l) => l.courseId === c.id).length;
                    return (
                      <div
                        key={c.id}
                        className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {c.ageGroup} yrs · {c.level} · {count} lessons · {c.durationHours} hrs
                          </div>
                          <h3 className="text-base font-semibold text-[var(--brand-primary-ink)] mt-1">
                            {c.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                            {c.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
                          <span className="text-xs text-slate-600 dark:text-slate-400">
                            {c.instructorName}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenCourse(c)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                          >
                            Open Course
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <h3 className="text-lg font-semibold text-[var(--brand-primary-ink)] font-display">
                  Live & Recorded Class Schedule
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {liveClasses.map((lc) => (
                    <div
                      key={lc.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {lc.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {lc.subjectName} · {lc.teacherName} · {lc.scheduledTime} ·{' '}
                          <span className="text-[var(--brand-accent-ink)] font-medium capitalize">
                            {lc.status}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenLiveClass(lc)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary-ink)] bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-[var(--brand-primary)] hover:text-white transition-colors whitespace-nowrap shrink-0"
                      >
                        <Video className="w-3.5 h-3.5" />
                        {lc.status === 'live' ? 'Join Live Room' : 'Open Session'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. AI LEARNING ASSISTANT */}
          {activeSection === 'ai-assistant' && (
            <AIAssistantPanel
              defaultAgeGroup={userProfile?.ageGroup || '12-14'}
              defaultLanguage={userProfile?.preferredLanguage || 'English'}
              defaultParentalMode={
                (userProfile?.parentalControlMode as ParentalControlMode) || 'guided_explorer'
              }
              savedSessions={savedAISessions}
              onSaveSession={onSaveAISession}
              prefill={aiPrefill}
            />
          )}

          {/* 4. MY HOMESCHOOL */}
          {activeSection === 'my-homeschool' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                    My Homeschool — Custom Family Curriculum
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Build custom age-wise learning plans, flexible daily schedules, and AI-assisted
                    weekly lesson blocks.
                  </p>
                </div>

                <form onSubmit={handleCreateHomeschoolPlan} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={hsChildName}
                      onChange={(e) => setHsChildName(e.target.value)}
                      placeholder="Child name"
                      className={fieldCls}
                    />
                    <select
                      value={hsAge}
                      onChange={(e) => setHsAge(e.target.value as AgeGroup)}
                      className={fieldCls}
                    >
                      {AGE_GROUPS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.title} ({g.label})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      maxLength={60}
                      value={hsGrade}
                      onChange={(e) => setHsGrade(e.target.value)}
                      placeholder="Grade label"
                      className={fieldCls}
                    />
                    <input
                      type="number"
                      step="0.5"
                      min={0.5}
                      max={12}
                      value={hsHours}
                      onChange={(e) => setHsHours(Number(e.target.value))}
                      placeholder="Daily hours"
                      className={`${fieldCls} tabular-nums`}
                    />
                  </div>

                  <input
                    type="text"
                    value={hsFocus}
                    onChange={(e) => setHsFocus(e.target.value)}
                    placeholder="Focus subjects (comma-separated)"
                    className={`w-full ${fieldCls}`}
                  />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Weekly Learning Schedule
                      </span>
                      <button
                        type="button"
                        disabled={hsGeneratingAI}
                        onClick={handleGenerateAIHomeschoolPlan}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
                      >
                        {hsGeneratingAI ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        Generate Schedule with AI
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      maxLength={1500}
                      value={hsSchedule}
                      onChange={(e) => setHsSchedule(e.target.value)}
                      className={`w-full ${fieldCls}`}
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Save Homeschool Plan
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {homeschoolPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                          {plan.childName} — {plan.gradeLabel}
                        </h3>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {plan.ageGroup} yrs · {plan.dailyHours} hrs/day · {plan.portfolioCount}{' '}
                          portfolio items
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDoc(doc(db, 'homeschoolPlans', plan.id));
                        }}
                        aria-label="Delete homeschool plan"
                        className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-xs font-medium text-[var(--brand-accent-ink)]">
                      {plan.focusAreas.join(' · ')}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                      {plan.weeklyScheduleText}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateDoc(doc(db, 'homeschoolPlans', plan.id), {
                            portfolioCount: plan.portfolioCount + 1,
                            updatedAt: serverTimestamp(),
                          });
                        }}
                        className="text-xs font-semibold text-[var(--brand-primary-ink)] hover:underline"
                      >
                        + Log Portfolio Project ({plan.portfolioCount})
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateDoc(doc(db, 'homeschoolPlans', plan.id), {
                            status: plan.status === 'active' ? 'paused' : 'active',
                            updatedAt: serverTimestamp(),
                          });
                        }}
                        className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:underline capitalize"
                      >
                        Status: {plan.status} (Toggle)
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Weekly Assignments & Parent Checklist */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                      Weekly Assignments & Assessments Checklist
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Track hands-on assignments, readings, and practical family projects.
                    </p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[var(--brand-accent-ink)] font-semibold">
                    {hsTasks.filter((t) => t.done).length} / {hsTasks.length} Done
                  </span>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!hsNewTask.trim()) return;
                    setHsTasks((prev) => [
                      ...prev,
                      { id: `t-${Date.now()}`, text: hsNewTask.trim(), done: false },
                    ]);
                    setHsNewTask('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={hsNewTask}
                    onChange={(e) => setHsNewTask(e.target.value)}
                    placeholder="Add weekly assignment or assessment goal..."
                    className={`flex-1 ${fieldCls}`}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] whitespace-nowrap"
                  >
                    Add Task
                  </button>
                </form>

                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {hsTasks.map((task) => (
                    <div key={task.id} className="py-2.5 flex items-center justify-between gap-3">
                      <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-800 dark:text-slate-200 flex-1">
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() =>
                            setHsTasks((prev) =>
                              prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
                            )
                          }
                          className="accent-[var(--brand-primary)] w-4 h-4 rounded"
                        />
                        <span className={task.done ? 'line-through text-slate-400' : ''}>
                          {task.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setHsTasks((prev) => prev.filter((t) => t.id !== task.id))}
                        aria-label="Remove task"
                        className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. MY BUSINESS LAB */}
          {activeSection === 'my-business-lab' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                    My Business Lab — Student Venture Builder
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Turn ideas into mini-businesses: track budget & sales in ₹ INR, validate
                    customer problems, and advance through startup stages.
                  </p>
                </div>

                <form onSubmit={handleCreateBusinessProject} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={bizName}
                    onChange={(e) => setBizName(e.target.value)}
                    placeholder="Venture / Brand name (e.g. LeafCraft Notebooks)"
                    className={fieldCls}
                  />
                  <input
                    type="text"
                    maxLength={80}
                    value={bizCategory}
                    onChange={(e) => setBizCategory(e.target.value)}
                    placeholder="Business category"
                    className={fieldCls}
                  />
                  <input
                    type="text"
                    maxLength={200}
                    value={bizCustomers}
                    onChange={(e) => setBizCustomers(e.target.value)}
                    placeholder="Target customers"
                    className={fieldCls}
                  />
                  <input
                    type="number"
                    min={0}
                    max={10000000}
                    value={bizBudget}
                    onChange={(e) => setBizBudget(Number(e.target.value))}
                    placeholder="Seed budget (INR)"
                    className={`${fieldCls} tabular-nums`}
                  />
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={bizProblem}
                    onChange={(e) => setBizProblem(e.target.value)}
                    placeholder="Problem solved & value proposition"
                    className={`md:col-span-2 ${fieldCls}`}
                  />
                  <button
                    type="submit"
                    className="w-fit inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Launch Mini-Business
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {businessProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                          {proj.ventureName}
                        </h3>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {proj.category} · Stage:{' '}
                          <span className="capitalize font-semibold">{proj.stage}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteDoc(doc(db, 'businessProjects', proj.id))}
                        className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {proj.problemSolved}
                    </p>
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums pt-2 border-t border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      <span>Budget: ₹{proj.budgetInr.toLocaleString()}</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Revenue: ₹{proj.revenueInr.toLocaleString()}
                      </span>
                    </div>
                    {proj.stage !== 'pitched' && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await updateDoc(doc(db, 'businessProjects', proj.id), {
                              revenueInr: proj.revenueInr + 500,
                              updatedAt: serverTimestamp(),
                            });
                          }}
                          className="px-2.5 py-1 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md"
                        >
                          + ₹500 Sale
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const order: BusinessProject['stage'][] = [
                              'idea',
                              'prototype',
                              'launched',
                              'pitched',
                            ];
                            const nextStage =
                              order[Math.min(order.indexOf(proj.stage) + 1, order.length - 1)];
                            await updateDoc(doc(db, 'businessProjects', proj.id), {
                              stage: nextStage,
                              updatedAt: serverTimestamp(),
                            });
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-[var(--brand-primary-ink)] bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-md hover:bg-amber-100 dark:hover:bg-amber-900/60"
                        >
                          Advance Stage
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. MY SPORTS ACADEMY */}
          {activeSection === 'my-sports-academy' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                    My Sports Academy — Fitness & Athletic Log
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Track sessions across Cricket, Archery, Kabaddi, Kho-Kho, Yoga, Chess,
                    Athletics, and Nutrition habits.
                  </p>
                </div>

                <form onSubmit={handleCreateSportsLog} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <select
                    value={sportName}
                    onChange={(e) => setSportName(e.target.value)}
                    className={fieldCls}
                  >
                    {[
                      'Archery',
                      'Cricket',
                      'Football',
                      'Kabaddi',
                      'Kho-Kho',
                      'Badminton',
                      'Chess',
                      'Yoga & Pranayama',
                      'Athletics',
                      'Swimming',
                      'Martial Arts',
                    ].map((sp) => (
                      <option key={sp} value={sp}>
                        {sp}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={5}
                    max={360}
                    value={sportMins}
                    onChange={(e) => setSportMins(Number(e.target.value))}
                    placeholder="Minutes"
                    className={`${fieldCls} tabular-nums`}
                  />
                  <input
                    type="text"
                    maxLength={200}
                    value={sportDrill}
                    onChange={(e) => setSportDrill(e.target.value)}
                    placeholder="Drill focus (e.g. Stance & footwork)"
                    className={fieldCls}
                  />
                  <input
                    type="text"
                    maxLength={120}
                    value={sportMetric}
                    onChange={(e) => setSportMetric(e.target.value)}
                    placeholder="Metric (e.g. 8/10 bullseyes)"
                    className={fieldCls}
                  />
                  <button
                    type="submit"
                    className="md:col-span-4 w-fit inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Log Training Session
                  </button>
                </form>
              </div>

              {/* Weekly Sports Summary & Guided Pranayama Timer */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                    Weekly Athletic Summary
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-xs text-slate-500 dark:text-slate-400">Total Minutes</div>
                      <div className="text-xl font-bold font-mono tabular-nums text-[var(--brand-primary-ink)] mt-1">
                        {sportsLogs.reduce((acc, l) => acc + l.sessionMinutes, 0)}m
                      </div>
                    </div>
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <div className="text-xs text-slate-500 dark:text-slate-400">Sessions Logged</div>
                      <div className="text-xl font-bold font-mono tabular-nums text-[var(--brand-accent-ink)] mt-1">
                        {sportsLogs.length}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Goal: 300 minutes of active physical conditioning, sports drills, and Yoga /
                    Pranayama each week.
                  </p>
                </div>

                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                      Guided Pranayama & Athletic Breath Pacer
                    </h3>
                    <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setBreathPattern('nadi');
                          setBreathSeconds(0);
                        }}
                        className={`px-2.5 py-1 rounded-md font-medium ${
                          breathPattern === 'nadi'
                            ? 'bg-white dark:bg-slate-900 text-[var(--brand-primary-ink)] shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        4-4-6 Calming
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBreathPattern('box');
                          setBreathSeconds(0);
                        }}
                        className={`px-2.5 py-1 rounded-md font-medium ${
                          breathPattern === 'box'
                            ? 'bg-white dark:bg-slate-900 text-[var(--brand-primary-ink)] shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        4-4-4-4 Box Focus
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const cycle = breathPattern === 'nadi' ? 14 : 16;
                    const pos = breathSeconds % cycle;
                    let phaseLabel = 'Inhale Slowly';
                    let remain = 4 - pos;
                    if (breathPattern === 'nadi') {
                      if (pos < 4) {
                        phaseLabel = 'Inhale (Puraka)';
                        remain = 4 - pos;
                      } else if (pos < 8) {
                        phaseLabel = 'Hold (Kumbhaka)';
                        remain = 8 - pos;
                      } else {
                        phaseLabel = 'Exhale (Rechaka)';
                        remain = 14 - pos;
                      }
                    } else {
                      if (pos < 4) {
                        phaseLabel = 'Inhale';
                        remain = 4 - pos;
                      } else if (pos < 8) {
                        phaseLabel = 'Hold Full';
                        remain = 8 - pos;
                      } else if (pos < 12) {
                        phaseLabel = 'Exhale';
                        remain = 12 - pos;
                      } else {
                        phaseLabel = 'Hold Empty';
                        remain = 16 - pos;
                      }
                    }
                    return (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl">
                        <div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Elapsed: <span className="font-mono tabular-nums">{breathSeconds}s</span>
                          </div>
                          <div className="text-lg font-semibold text-[var(--brand-primary-ink)] mt-0.5">
                            {breathRunning ? `${phaseLabel} · ${remain}s` : 'Ready to Begin'}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setBreathRunning((r) => !r)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)]"
                          >
                            {breathRunning ? (
                              <>
                                <Pause className="w-3.5 h-3.5" />
                                Pause
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5" />
                                Start Timer
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setBreathRunning(false);
                              setBreathSeconds(0);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              setSportName('Yoga & Pranayama');
                              setSportMins(Math.max(5, Math.ceil(breathSeconds / 60) || 10));
                              setSportDrill(
                                breathPattern === 'nadi'
                                  ? 'Nadi Shodhana 4-4-6 Breath Control'
                                  : 'Box Breathing 4-4-4-4 Athletic Focus'
                              );
                              setSportMetric(`${Math.max(1, Math.floor(breathSeconds / (breathPattern === 'nadi' ? 14 : 16)))} cycles`);
                              setBreathRunning(false);
                            }}
                            className="px-3 py-2 text-xs font-semibold text-[var(--brand-accent-ink)] bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg"
                          >
                            Pre-fill Log
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
                {sportsLogs.length === 0 ? (
                  <p className="p-6 text-sm text-slate-600 dark:text-slate-400">
                    No sports sessions logged yet. Record your first practice session above.
                  </p>
                ) : (
                  sportsLogs.map((log) => (
                    <div key={log.id} className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-[var(--brand-primary-ink)]">
                          {log.sportName} · {log.sessionMinutes} min
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {log.drillFocus} · {log.fitnessMetric} · {log.loggedDate}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteDoc(doc(db, 'sportsLogs', log.id))}
                        className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 7. MY SANSKRIT & SHASTRA */}
          {activeSection === 'my-sanskrit-shastra' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  My Sanskrit & Shastra — Indian Knowledge Systems
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Explore Vedas, Upanishads, Bhagavad Gita, Chanakya Niti, Ayurveda, and Indian
                  Astronomy with authentic source text, Devanagari phonetics, and inquiry questions.
                </p>
              </div>

              {/* Interactive Devanagari Varnamala Explorer */}
              {(() => {
                const varnas = [
                  { char: 'अ', iast: 'a', note: 'Short guttural vowel (as in "about")', group: 'Swara (Vowel)' },
                  { char: 'आ', iast: 'ā', note: 'Long open vowel (as in "father")', group: 'Swara (Vowel)' },
                  { char: 'इ', iast: 'i', note: 'Short palatal vowel (as in "sit")', group: 'Swara (Vowel)' },
                  { char: 'ई', iast: 'ī', note: 'Long palatal vowel (as in "machine")', group: 'Swara (Vowel)' },
                  { char: 'उ', iast: 'u', note: 'Short labial vowel (as in "put")', group: 'Swara (Vowel)' },
                  { char: 'ए', iast: 'e', note: 'Long mid vowel (as in "they")', group: 'Swara (Vowel)' },
                  { char: 'ओ', iast: 'o', note: 'Long rounded vowel (as in "go")', group: 'Swara (Vowel)' },
                  { char: 'क', iast: 'ka', note: 'Unvoiced velar stop (throat)', group: 'Kavarga' },
                  { char: 'च', iast: 'ca', note: 'Unvoiced palatal stop (palate)', group: 'Chavarga' },
                  { char: 'त', iast: 'ta', note: 'Soft dental stop (tongue at teeth)', group: 'Tavarga' },
                  { char: 'प', iast: 'pa', note: 'Unvoiced labial stop (both lips)', group: 'Pavarga' },
                  { char: 'ॐ', iast: 'oṃ', note: 'Pranava resonance (A-U-M unification)', group: 'Pranava' },
                ];
                const currentVarna = varnas[selectedVarnaIdx] || varnas[0];
                const speakText = (txt: string) => {
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    const utt = new SpeechSynthesisUtterance(txt);
                    utt.lang = 'hi-IN';
                    utt.rate = 0.85;
                    window.speechSynthesis.speak(utt);
                  }
                };
                return (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                          Interactive Devanagari Varnamala & Phonetics Studio
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          Select any syllable to inspect its articulation point and listen to pronunciation.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(currentVarna.char)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)]"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Pronounce &ldquo;{currentVarna.iast}&rdquo;
                      </button>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2">
                      {varnas.map((v, i) => (
                        <button
                          key={v.char}
                          type="button"
                          onClick={() => {
                            setSelectedVarnaIdx(i);
                            speakText(v.char);
                          }}
                          className={`p-2.5 rounded-lg border text-center transition-colors ${
                            i === selectedVarnaIdx
                              ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                              : 'bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:border-[var(--brand-primary)]'
                          }`}
                        >
                          <div className="text-lg font-display font-semibold">{v.char}</div>
                          <div className="text-[11px] font-mono opacity-80">{v.iast}</div>
                        </button>
                      ))}
                    </div>

                    <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs flex flex-wrap items-center justify-between gap-2">
                      <span>
                        <strong className="text-[var(--brand-primary-ink)]">{currentVarna.group}:</strong>{' '}
                        <span className="text-slate-700 dark:text-slate-300">{currentVarna.note}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onRequestAI(
                            `Teach me 5 common Sanskrit words starting with "${currentVarna.char}" (${currentVarna.iast}) and their simple meanings.`,
                            'explain'
                          )
                        }
                        className="font-semibold text-[var(--brand-accent-ink)] hover:underline"
                      >
                        Explore Words with AI Mentor →
                      </button>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SHASTRA_ENTRIES.map((item) => {
                  const isSaved = bookmarkedShastras.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-semibold text-[var(--brand-accent-ink)]">
                          {item.source}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = isSaved
                              ? bookmarkedShastras.filter((id) => id !== item.id)
                              : [...bookmarkedShastras, item.id];
                            setBookmarkedShastras(next);
                            try {
                              localStorage.setItem(
                                'gurukul_bookmarked_shastras',
                                JSON.stringify(next)
                              );
                            } catch {
                              // Ignore
                            }
                          }}
                          aria-label="Bookmark verse"
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            isSaved
                              ? 'text-[var(--brand-accent-ink)]'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          {isSaved ? 'Saved' : 'Save'}
                        </button>
                      </div>
                      <div className="text-lg font-medium text-[var(--brand-primary-ink)] font-display">
                        {item.devanagari}
                      </div>
                      <div className="text-xs italic text-slate-500 dark:text-slate-400">
                        {item.transliteration}
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        {item.meaning}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-200 dark:border-slate-800 pt-3">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          Historical Context:{' '}
                        </span>
                        {item.context}
                      </p>
                      <p className="text-xs text-[var(--brand-primary-ink)] bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                        <span className="font-semibold">Reflect & Question: </span>
                        {item.inquiryQuestion}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 8. MY SKILL ACADEMY */}
          {activeSection === 'my-skill-academy' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  My Skill Academy — Future-Ready Practical Skills
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Master public speaking, negotiation, design thinking, digital marketing,
                  cybersecurity awareness, and personal finance.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    title: 'Public Speaking & Storytelling',
                    detail:
                      'Structure a 3-minute persuasive talk using ancient Bharatiya rhetoric and modern stage presence.',
                  },
                  {
                    title: 'Financial Literacy & Investing',
                    detail:
                      'Understand compounding, UPI safety, budgeting needs vs wants, and ethical wealth stewardship.',
                  },
                  {
                    title: 'Design Thinking & Prototyping',
                    detail:
                      'Empathize with users, sketch low-cost wireframes, test assumptions, and iterate rapidly.',
                  },
                  {
                    title: 'Cyber Safety & Digital Citizenship',
                    detail:
                      'Spot phishing attempts, protect family privacy, verify online sources, and practice respectful dialogue.',
                  },
                  {
                    title: 'Project Management & Teamwork',
                    detail:
                      'Break multi-week science or business projects into clear milestones and shared responsibilities.',
                  },
                  {
                    title: 'Video Production & 3D Design',
                    detail:
                      'Communicate science experiments and cultural heritage stories through clear visual media.',
                  },
                ].map((skill) => (
                  <div
                    key={skill.title}
                    className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2"
                  >
                    <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                      {skill.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {skill.detail}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestAI(
                          `Guide me through a practical 15-minute skill challenge for "${skill.title}".`,
                          'explain'
                        )
                      }
                      className="pt-1 text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
                    >
                      Practice with AI Mentor
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. MY INNOVATION LAB (Interactive Vedic Geometry + Smart Sensor Lab) */}
          {activeSection === 'my-innovation-lab' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  My Innovation Lab — Baudhayana Geometry & Smart Sensor Sandbox
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Manipulate parameters below to explore both Baudhayana’s Sulba Sutra diagonal
                  theorem and an automated smart-agriculture soil moisture threshold controller.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Interactive Geometric & Sensor Stage */}
                <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-3">
                    <span className="font-semibold text-[var(--brand-primary-ink)]">
                      Stage 1: Sulba Sutra Right Triangle (c² = a² + b²)
                    </span>
                    <span className="font-mono tabular-nums">
                      c = {diagonalC.toFixed(2)} units
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 320 200"
                    className="w-full h-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
                    aria-label="Interactive right triangle geometry visualization"
                  >
                    <polygon
                      points={`40,165 ${40 + sideA * 22},165 40,${165 - sideB * 18}`}
                      fill="var(--brand-primary)"
                      fillOpacity="0.14"
                      stroke="var(--brand-primary-ink)"
                      strokeWidth="2.5"
                    />
                    <line
                      x1="40"
                      y1={165 - sideB * 18}
                      x2={40 + sideA * 22}
                      y2="165"
                      stroke="var(--brand-accent)"
                      strokeWidth="3"
                    />
                    <text
                      x={40 + sideA * 11}
                      y="182"
                      fontSize="11"
                      fill="var(--brand-primary-ink)"
                      textAnchor="middle"
                    >
                      a = {sideA}
                    </text>
                    <text
                      x="22"
                      y={165 - sideB * 9}
                      fontSize="11"
                      fill="var(--brand-primary-ink)"
                      textAnchor="middle"
                    >
                      b = {sideB}
                    </text>
                    <text
                      x={56 + sideA * 11}
                      y={155 - sideB * 9}
                      fontSize="11"
                      fill="var(--brand-accent-ink)"
                      fontWeight="600"
                    >
                      c = {diagonalC.toFixed(2)}
                    </text>
                  </svg>

                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Smart Soil Sensor Simulation: Moisture {soilMoisture}% vs Threshold{' '}
                      {moistureThreshold}%
                    </span>
                    <span
                      className={`font-semibold ${
                        isIrrigationActive
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {isIrrigationActive ? '▲ IRRIGATION ACTIVE' : '● NOMINAL MOISTURE'}
                    </span>
                  </div>
                </div>

                {/* Parameter Control Deck */}
                <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      <span>Base Side (a)</span>
                      <span className="font-mono tabular-nums">{sideA} units</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={sideA}
                      onChange={(e) => setSideA(Number(e.target.value))}
                      className="w-full accent-[var(--brand-primary)]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      <span>Height Side (b)</span>
                      <span className="font-mono tabular-nums">{sideB} units</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={8}
                      value={sideB}
                      onChange={(e) => setSideB(Number(e.target.value))}
                      className="w-full accent-[var(--brand-primary)]"
                    />
                  </div>

                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                    <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      <span>Live Soil Moisture Reading</span>
                      <span className="font-mono tabular-nums">{soilMoisture}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      value={soilMoisture}
                      onChange={(e) => setSoilMoisture(Number(e.target.value))}
                      className="w-full accent-[var(--brand-accent)]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      <span>Automation Threshold</span>
                      <span className="font-mono tabular-nums">{moistureThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={75}
                      value={moistureThreshold}
                      onChange={(e) => setMoistureThreshold(Number(e.target.value))}
                      className="w-full accent-[var(--brand-primary)]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSideA(3);
                      setSideB(4);
                      setSoilMoisture(38);
                      setMoistureThreshold(45);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:border-slate-500"
                  >
                    Reset Simulation
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 10. MY CAREER PATH */}
          {activeSection === 'my-career-path' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  My Career Path — Aptitude & Future Discovery
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Answer four interest prompts to map your strengths to future careers, higher
                  education pathways, and hands-on portfolio projects.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    q: 'Which weekend project excites you most?',
                    opts: [
                      {
                        label: 'Building a sensor robot or software app',
                        track: 'AI, Robotics & Deep Tech',
                      },
                      {
                        label: 'Designing & selling an eco-friendly product',
                        track: 'Entrepreneurship & Venture Leadership',
                      },
                      {
                        label: 'Researching history, Sanskrit texts & teaching others',
                        track: 'Civilizational Research, Law & Education',
                      },
                      {
                        label: 'Coaching sports tactics or growing organic food',
                        track: 'Sports Science, Ecology & Sustainability',
                      },
                    ],
                  },
                  {
                    q: 'How do you prefer to solve a complex challenge?',
                    opts: [
                      {
                        label: 'Analyze equations, code logic, and data patterns',
                        track: 'AI, Robotics & Deep Tech',
                      },
                      {
                        label: 'Interview customers and test a real budget',
                        track: 'Entrepreneurship & Venture Leadership',
                      },
                      {
                        label: 'Debate ethics, context, and human stories',
                        track: 'Civilizational Research, Law & Education',
                      },
                      {
                        label: 'Train daily through discipline and field observation',
                        track: 'Sports Science, Ecology & Sustainability',
                      },
                    ],
                  },
                  {
                    q: 'Which Gurukul domain do you lose track of time exploring?',
                    opts: [
                      {
                        label: 'Coding, 3D design & Baudhayana geometry',
                        track: 'AI, Robotics & Deep Tech',
                      },
                      {
                        label: 'Branding, financial math & school marketplace',
                        track: 'Entrepreneurship & Venture Leadership',
                      },
                      {
                        label: 'Classical music, theatre, Upanishads & writing',
                        track: 'Civilizational Research, Law & Education',
                      },
                      {
                        label: 'Archery, Ayurveda nutrition & water conservation',
                        track: 'Sports Science, Ecology & Sustainability',
                      },
                    ],
                  },
                  {
                    q: 'What impact do you most want to build by age 22?',
                    opts: [
                      {
                        label: 'Engineer clean-tech or AI tools for Bharat',
                        track: 'AI, Robotics & Deep Tech',
                      },
                      {
                        label: 'Lead an ethical startup creating local livelihoods',
                        track: 'Entrepreneurship & Venture Leadership',
                      },
                      {
                        label: 'Shape policy, education, heritage, or cinema',
                        track: 'Civilizational Research, Law & Education',
                      },
                      {
                        label: 'Represent in athletics or pioneer regenerative farming',
                        track: 'Sports Science, Ecology & Sustainability',
                      },
                    ],
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2.5"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {item.q}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {item.opts.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() =>
                            setCareerAnswers((prev) => ({ ...prev, [idx]: opt.track }))
                          }
                          className={`text-left px-3.5 py-2.5 text-xs font-medium rounded-lg border transition-colors ${
                            careerAnswers[idx] === opt.track
                              ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {careerRecommendation && (
                <div className="p-5 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl space-y-3">
                  <div className="text-xs font-semibold text-[var(--brand-accent-ink)]">
                    Recommended Pathway & Portfolio Roadmap
                  </div>
                  <div className="text-lg font-semibold text-[var(--brand-primary-ink)] font-display">
                    {careerRecommendation}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    Suggested next milestones: Complete 2 applied lab projects in this track, log
                    consistent weekly reflections, and prepare an industry mentor review deck.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestAI(
                        `Build a personalized 6-month career & portfolio roadmap for the "${careerRecommendation}" pathway including vocational skills and capstone project ideas.`,
                        'study_plan'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)]"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    Generate Custom Career Roadmap with AI
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 11. MY LIFE ACADEMY */}
          {activeSection === 'my-life-academy' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  My Life Academy — Character, Nature & Practical Living
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Cultivate emotional intelligence, self-awareness, organic farming, water
                  conservation, cooking nutrition, first aid, and community service (Seva).
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    area: 'Emotional Intelligence & Discipline',
                    practice:
                      'Daily 10-minute gratitude journal, breath regulation before difficult exams, and active listening.',
                  },
                  {
                    area: 'Organic Gardening & Water Stewardship',
                    practice:
                      'Grow 3 native medicinal or kitchen herbs, track weekly rainwater savings, and prepare natural compost.',
                  },
                  {
                    area: 'Nutrition, Cooking & First Aid',
                    practice:
                      'Prepare balanced seasonal meals without ultra-processed sugar and master basic wound/heatstroke first aid.',
                  },
                  {
                    area: 'Community Service (Seva) & Leadership',
                    practice:
                      'Lead a weekend neighborhood cleanliness drive, literacy circle, or senior-citizen digital help desk.',
                  },
                ].map((life) => (
                  <div
                    key={life.area}
                    className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2"
                  >
                    <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
                      {life.area}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {life.practice}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestAI(
                          `Design a family weekend practical activity for "${life.area}".`,
                          'explain'
                        )
                      }
                      className="pt-1 text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
                    >
                      Get Weekend Activity Guide
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 12. BHARAT KNOWLEDGE LIBRARY */}
          {activeSection === 'bharat-library' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                    Bharat Knowledge Library
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Curated books, biographies, workbooks, and open educational resources across
                    every discipline.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={librarySearch}
                    onChange={(e) => setLibrarySearch(e.target.value)}
                    placeholder="Search library resources..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLibrary.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.category} · {item.ageGroup} yrs · {item.format}
                      </div>
                      <h3 className="text-base font-semibold text-[var(--brand-primary-ink)] mt-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestAI(
                          `Summarize key lessons from "${item.title}" (${item.category}) and create a short practice activity.`,
                          'explain'
                        )
                      }
                      className="w-fit text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
                    >
                      Ask AI Mentor to Summarize or Quiz Me
                    </button>
                  </div>
                ))}
              </div>

              {/* Earned Certificates & Lookup */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-[var(--brand-primary-ink)] flex items-center gap-2">
                    <Award className="w-4 h-4 text-[var(--brand-accent-ink)]" />
                    Verified Certificates ({certificates.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => onOpenCertificate(certificates[0] || null)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary-ink)] bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-[var(--brand-primary)] hover:text-white transition-colors"
                  >
                    Verify / Print Certificate
                  </button>
                </div>
                {certificates.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Complete courses or ask an Administrator to issue verified competition/course
                    certificates. You can also verify any code using the button above.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {certificates.map((cert) => (
                      <button
                        key={cert.id}
                        type="button"
                        onClick={() => onOpenCertificate(cert)}
                        className="text-left p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-[var(--brand-primary)] transition-colors"
                      >
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {cert.courseTitle}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          Issued to {cert.recipientName} · {cert.issueDate}
                        </div>
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                          Verification: {cert.verificationCode} · {cert.status}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 13. ADMIN PANEL */}
          {activeSection === 'admin-panel' && (
            <AdminPanel
              currentUserUid={userProfile?.uid || ''}
              isAdmin={isAdmin}
              categories={categories}
              subjects={subjects}
              courses={courses}
              lessons={lessons}
              liveClasses={liveClasses}
              usersList={usersList}
              certificates={certificates}
            />
          )}
        </main>
      </div>
    </div>
  );
};
