import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Search,
  CheckCircle2,
  PlayCircle,
  Trophy,
  Flame,
  Calendar,
} from 'lucide-react';
import {
  AGE_GROUPS,
  ROLE_META,
  type AgeGroup,
  type AISession,
  type ColorPaletteId,
  type Course,
  type LeaderboardEntry,
  type LearningCategory,
  type LiveClass,
  type ParentalControlMode,
  type ThemeMode,
  type UserProfile,
  type WorkspaceSection,
} from '../types';
import {
  FEATURED_MENTORS,
  SHASTRA_ENTRIES,
  SUBJECT_INDEX_BY_CATEGORY,
} from '../data/curriculumSeed';
import { AIAssistantPanel } from './AIAssistantPanel';
import { ThemeSwitcher } from './ThemeSwitcher';

interface HomepageProps {
  categories: LearningCategory[];
  courses: Course[];
  liveClasses: LiveClass[];
  leaderboard: LeaderboardEntry[];
  userProfile: UserProfile | null;
  savedAISessions: AISession[];
  themeMode: ThemeMode;
  colorPalette: ColorPaletteId;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onChangePalette: (palette: ColorPaletteId) => void;
  onOpenWorkspace: (section?: WorkspaceSection) => void;
  onOpenCourse: (course: Course) => void;
  onOpenLiveClass: (liveClass: LiveClass) => void;
  onOpenCertificateLookup: () => void;
  onSignIn: () => void;
  onSaveAISession?: (session: Omit<AISession, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
}

const IMAGE_ASSETS = {
  hero: '/src/assets/images/hero_gurukul_campus_1795701808778.jpg',
  shastra: '/src/assets/images/card_gurukul_shastra_1795701809906.jpg',
  entrepreneurship: '/src/assets/images/card_entrepreneurship_lab_1795701811236.jpg',
  sports: '/src/assets/images/card_sports_academy_1795701810990.jpg',
  innovation: '/src/assets/images/card_ai_innovation_1795701811217.jpg',
};

export const Homepage: React.FC<HomepageProps> = ({
  categories,
  courses,
  liveClasses,
  leaderboard,
  userProfile,
  savedAISessions,
  themeMode,
  colorPalette,
  onChangeThemeMode,
  onChangePalette,
  onOpenWorkspace,
  onOpenCourse,
  onOpenLiveClass,
  onOpenCertificateLookup,
  onSignIn,
  onSaveAISession,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    categories[0]?.id || 'cat-academic'
  );
  const [subjectSearch, setSubjectSearch] = useState('');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<AgeGroup | 'all'>('all');
  const [courseFilterCat, setCourseFilterCat] = useState<string>('all');
  const [activeShastraIdx, setActiveShastraIdx] = useState(0);

  const activeCategory =
    categories.find((c) => c.id === selectedCategoryId) || categories[0];

  const subjectList = useMemo(() => {
    const baseSubjects = SUBJECT_INDEX_BY_CATEGORY[selectedCategoryId] || [];
    if (!subjectSearch.trim()) return baseSubjects;
    const q = subjectSearch.toLowerCase();
    return Object.entries(SUBJECT_INDEX_BY_CATEGORY)
      .flatMap(([, items]) => items)
      .filter((item) => item.toLowerCase().includes(q));
  }, [selectedCategoryId, subjectSearch]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      if (selectedAgeGroup !== 'all' && c.ageGroup !== selectedAgeGroup) return false;
      if (courseFilterCat !== 'all' && c.categoryId !== courseFilterCat) return false;
      return true;
    });
  }, [courses, selectedAgeGroup, courseFilterCat]);

  const activeShastra = SHASTRA_ENTRIES[activeShastraIdx] || SHASTRA_ENTRIES[0];

  return (
    <div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* 1. HERO SECTION */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-[var(--brand-accent-ink)]">
                Learn. Live. Lead. Build Bharat.
              </p>
              <h1
                className="mt-4 font-bold tracking-tight text-[var(--brand-primary-ink)] font-display leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
              >
                Modern STEM mastery rooted in timeless Indian wisdom.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                A complete online school, homeschooling ecosystem, entrepreneurship lab, and
                sports academy built for learners from early childhood through young adulthood.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('my-gurukul')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors whitespace-nowrap shrink-0"
                >
                  Open Learning Workspace
                  <ArrowRight className="w-4 h-4" />
                </button>
                {!userProfile && (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="px-5 py-3 text-sm font-semibold text-[var(--brand-primary-ink)] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:border-[var(--brand-primary)] transition-colors whitespace-nowrap shrink-0"
                  >
                    Sign In with Google
                  </button>
                )}
              </div>

              <div className="mt-6">
                <ThemeSwitcher
                  themeMode={themeMode}
                  colorPalette={colorPalette}
                  onChangeThemeMode={onChangeThemeMode}
                  onChangePalette={onChangePalette}
                  variant="inline"
                />
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span>Education for Life</span>
              <span aria-hidden="true">·</span>
              <span>Values for Generations</span>
              <span aria-hidden="true">·</span>
              <span>Skills for the Future</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-100 to-amber-50 dark:from-slate-900 dark:to-slate-800">
              <img
                src={IMAGE_ASSETS.hero}
                alt="Students learning collaboratively under a banyan tree at a sunlit Indian sandstone Gurukul campus"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column foundation metrics strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50/70 dark:bg-slate-900/70">
          {[
            { num: '10', label: 'Holistic Learning Domains', detail: 'Academics to Career Readiness' },
            { num: '6', label: 'Age-Calibrated Tracks', detail: 'Ages 3–5 through 18+ Founders' },
            { num: '9', label: 'Role-Based Dashboards', detail: 'Students, Parents, Coaches & Admins' },
            { num: '9', label: 'Indian Languages in AI Tutor', detail: 'Child-safe multilingual mentoring' },
          ].map((item) => (
            <div key={item.label} className="p-5">
              <div className="text-2xl font-bold text-[var(--brand-primary-ink)] font-mono tabular-nums">
                {item.num}
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {item.label}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. EXPLORE LEARNING CATEGORIES & FULL SUBJECT INDEX */}
      <section
        id="explore-categories"
        className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 py-16"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
                01. Explore All 10 Learning Categories & Subject Index
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
                Browse over 160 structured subjects across academics, traditional Hindu Gurukul
                knowledge, homeschooling, entrepreneurship, sports, arts, technology, and life skills.
              </p>
            </div>

            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={subjectSearch}
                onChange={(e) => setSubjectSearch(e.target.value)}
                placeholder="Search any subject (e.g. Sanskrit, AI, Archery)..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-2 focus:outline-[var(--brand-primary)]"
              />
            </div>
          </div>

          {/* Interactive Category Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {categories.map((cat) => {
              const isSelected = cat.id === selectedCategoryId && !subjectSearch.trim();
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSubjectSearch('');
                    setSelectedCategoryId(cat.id);
                  }}
                  className={`text-left p-3.5 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[var(--brand-primary)] border-[var(--brand-primary)] text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="text-sm font-semibold leading-snug">{cat.name}</div>
                  <div
                    className={`text-xs mt-1 line-clamp-1 ${
                      isSelected ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {cat.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Category Detail & Subject Index */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div>
                <h3 className="text-xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  {subjectSearch.trim()
                    ? `Subject Matches for "${subjectSearch}"`
                    : activeCategory?.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {subjectSearch.trim()
                    ? `Showing ${subjectList.length} matching subjects across all learning domains.`
                    : activeCategory?.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorkspace('lms-catalog')}
                className="px-4 py-2 text-xs font-semibold text-[var(--brand-primary-ink)] border border-slate-300 dark:border-slate-700 rounded-lg hover:border-[var(--brand-primary)] transition-colors whitespace-nowrap shrink-0"
              >
                Explore Courses in LMS
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {subjectList.map((subjectName) => (
                <button
                  key={subjectName}
                  type="button"
                  onClick={() => onOpenWorkspace('lms-catalog')}
                  className="text-left px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-[var(--brand-accent)] hover:bg-white dark:hover:bg-slate-900 transition-colors flex items-center justify-between gap-2"
                >
                  <span className="truncate">{subjectName}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. ACADEMIC LEARNING (AGE-WISE STRUCTURE) */}
      <section id="academic-learning" className="border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  02. Age-Calibrated Academic Learning
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                  Every subject is structured across six developmental stages with Beginner,
                  Intermediate, and Advanced mastery tracks—uniting modern STEM, Indian languages
                  (English, Hindi, Sanskrit, Telugu), and Financial Mathematics.
                </p>

                <div className="mt-6 space-y-2.5">
                  {AGE_GROUPS.map((group) => (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => {
                        setSelectedAgeGroup(group.id);
                        document
                          .getElementById('popular-courses')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-[var(--brand-primary)] transition-colors text-left"
                    >
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {group.title}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {group.label} · Beginner / Int / Adv
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="h-full min-h-[340px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <img
                  src={IMAGE_ASSETS.innovation}
                  alt="Educational robotics arm alongside Vedic golden-ratio geometric diagrams and science lab glassware"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HINDU GURUKUL LEARNING */}
      <section
        id="gurukul-learning"
        className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 py-16"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[320px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-amber-50 dark:bg-slate-900">
                <img
                  src={IMAGE_ASSETS.shastra}
                  alt="Sanskrit palm-leaf manuscripts, brass diya lamp, and ancient Indian astronomy astrolabe"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  03. Hindu Gurukul Education & Indian Knowledge Systems
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                  Taught respectfully with authentic primary sources, historical context, and open
                  philosophical questioning—covering Vedas, Upanishads, Bhagavad Gita, Sanskrit,
                  Ayurveda, Indian Astronomy, Temple Architecture, and Chanakya Niti.
                </p>
              </div>

              {/* Interactive Shastra Reader Preview */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--brand-accent-ink)]">
                    {activeShastra.source}
                  </span>
                  <div className="flex items-center gap-1">
                    {SHASTRA_ENTRIES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveShastraIdx(idx)}
                        className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors ${
                          idx === activeShastraIdx
                            ? 'bg-[var(--brand-primary)] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-lg sm:text-xl font-medium text-[var(--brand-primary-ink)] font-display">
                  {activeShastra.devanagari}
                </p>
                <p className="text-xs italic text-slate-500 dark:text-slate-400">
                  {activeShastra.transliteration}
                </p>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {activeShastra.meaning}
                </p>
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    Critical Inquiry Prompt:{' '}
                  </span>
                  {activeShastra.inquiryQuestion}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('my-sanskrit-shastra')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                >
                  Open My Sanskrit & Shastra Academy
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HOMESCHOOLING PROGRAM */}
      <section id="homeschooling" className="border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
                04. Dedicated Homeschooling Ecosystem
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Empower parents to tailor every child’s education around curiosity, pace, and
                real-world mastery—combining custom schedules, AI-generated lesson plans, learning
                portfolios, online assessments, and live mentor support.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  'Custom age & grade learning plans',
                  'Flexible daily study schedules',
                  'AI-generated weekly lesson plans',
                  'Digital portfolio & assessment logs',
                  'Downloadable worksheets & guides',
                  'Parent community & mentor reviews',
                ].map((feat) => (
                  <div
                    key={feat}
                    className="flex items-center gap-2.5 text-sm text-slate-800 dark:text-slate-200 py-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--brand-accent-ink)] shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace('my-homeschool')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                >
                  Launch My Homeschool Planner
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-semibold text-[var(--brand-primary-ink)]">
                  Sample Parent-Led Daily Rhythm (Ages 9–11)
                </h3>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  4.5 hrs / day
                </span>
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {[
                  { time: '07:15 – 08:00', block: 'Yoga, Pranayama & Sanskrit Shloka Recitation' },
                  { time: '09:00 – 10:30', block: 'Mathematics (Sulba Geometry) & English Writing' },
                  { time: '11:00 – 12:15', block: 'Science Inquiry & Organic Gardening Activity' },
                  { time: '15:30 – 16:30', block: 'Mini-Business Product Design & Reading Portfolio' },
                  { time: '17:00 – 18:00', block: 'Archery / Cricket Training & Sports Nutrition' },
                ].map((row) => (
                  <div key={row.time} className="py-3 flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                      {row.time}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200 text-right sm:text-left flex-1">
                      {row.block}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ENTREPRENEURSHIP ACADEMY & 7. SPORTS ACADEMY */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 6. Entrepreneurship Academy */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <img
                src={IMAGE_ASSETS.entrepreneurship}
                alt="Young Indian student founders prototyping a sustainable product and mapping a business plan"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  05. Entrepreneurship & Business Academy
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Start a real mini-business, build a brand, manage a budget in ₹ INR, practice
                  negotiation, and pitch at the school startup marketplace.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                  Financial Literacy · AI for Business · Sales & Marketing · Startup Challenges
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorkspace('my-business-lab')}
                className="w-fit inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
              >
                Open My Business Lab
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 7. Sports Academy */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-4/3 bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <img
                src={IMAGE_ASSETS.sports}
                alt="Indian youth athletes practicing archery and morning yoga discipline on an open grass field"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
                  06. Sports & Physical Development Academy
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Train across Cricket, Football, Archery, Kabaddi, Kho-Kho, Chess, Martial Arts,
                  Athletics, and Yoga with live performance logs and coach reviews.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                  Performance Tracking · Coach Profiles · Nutrition Education · Fitness Challenges
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorkspace('my-sports-academy')}
                className="w-fit inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
              >
                Open My Sports Academy
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. AI LEARNING ASSISTANT */}
      <section className="border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
              07. AI Personal Learning Assistant
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Powered by Gemini with child-safe guardrails, parental controls, 9 Indian languages,
              interactive quizzes, and story-based explanations.
            </p>
          </div>
          <AIAssistantPanel
            compact
            defaultAgeGroup={userProfile?.ageGroup || '12-14'}
            defaultLanguage={userProfile?.preferredLanguage || 'English'}
            defaultParentalMode={
              (userProfile?.parentalControlMode as ParentalControlMode) || 'guided_explorer'
            }
            savedSessions={savedAISessions}
            onSaveSession={onSaveAISession}
          />
        </div>
      </section>

      {/* 9. POPULAR COURSES & LIVE CLASSES */}
      <section
        id="popular-courses"
        className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 py-16"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
                08. Popular Courses & Live Classes
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                Filter by developmental age band or learning domain. Click any course to inspect
                lessons, resources, and enroll.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedAgeGroup}
                onChange={(e) => setSelectedAgeGroup(e.target.value as AgeGroup | 'all')}
                aria-label="Filter courses by age band"
                className="px-3 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
              >
                <option value="all">All Age Bands (3–18+)</option>
                {AGE_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title} ({g.label})
                  </option>
                ))}
              </select>

              <select
                value={courseFilterCat}
                onChange={(e) => setCourseFilterCat(e.target.value)}
                aria-label="Filter courses by category"
                className="px-3 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100"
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCourses.slice(0, 6).map((course) => (
              <div
                key={course.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between hover:border-[var(--brand-primary)] transition-colors"
              >
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {course.ageGroup} yrs · {course.level} · {course.durationHours} hrs
                  </div>
                  <h3 className="text-lg font-semibold text-[var(--brand-primary-ink)] font-display mt-2 leading-snug">
                    {course.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                    {course.description}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                    {course.instructorName}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenCourse(course)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary-ink)] bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-[var(--brand-primary)] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    View Course
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Upcoming Live & Recorded Schedule */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-base font-semibold text-[var(--brand-primary-ink)] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--brand-accent-ink)]" />
                Live & Recorded Gurukul Sessions
              </h3>
              <button
                type="button"
                onClick={() => onOpenWorkspace('lms-catalog')}
                className="text-xs font-semibold text-[var(--brand-primary-ink)] hover:underline"
              >
                Full Schedule
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {liveClasses.slice(0, 4).map((lc) => (
                <button
                  key={lc.id}
                  type="button"
                  onClick={() => onOpenLiveClass(lc)}
                  className="text-left p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-[var(--brand-primary)] transition-colors"
                >
                  <div className="text-xs text-[var(--brand-accent-ink)] font-medium capitalize">
                    {lc.status} · {lc.scheduledTime}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 line-clamp-2">
                    {lc.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    {lc.teacherName} · {lc.ageGroup} yrs
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. FEATURED TEACHERS AND MENTORS */}
      <section className="border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
              09. Featured Acharyas, Teachers & Mentors
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
              Educators blending academic depth, traditional scholarship, startup mentorship, and
              athletic discipline.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURED_MENTORS.map((mentor) => (
              <div
                key={mentor.name}
                className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-lg bg-[var(--brand-primary)] text-white font-display font-semibold flex items-center justify-center text-base">
                    {mentor.name
                      .split(' ')
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-4">
                    {mentor.name}
                  </h3>
                  <p className="text-xs font-medium text-[var(--brand-accent-ink)] mt-0.5">
                    {mentor.role}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {mentor.experience}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  {mentor.specialty}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. STUDENT ACHIEVEMENTS & LEADERBOARD */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
                10. Student Achievements & Effort Leaderboard
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                Recognizing daily consistency, creative prototypes, sportsmanship, and community
                stewardship alongside academic mastery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenWorkspace('my-gurukul')}
              className="text-xs font-semibold text-[var(--brand-primary-ink)] hover:underline whitespace-nowrap shrink-0"
            >
              View Your Badges & Streaks
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Rank</th>
                    <th className="px-5 py-3.5 font-semibold">Learner</th>
                    <th className="px-5 py-3.5 font-semibold">Track & Age</th>
                    <th className="px-5 py-3.5 font-semibold">Notable Milestones</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Streak</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {leaderboard.map((entry, idx) => (
                    <tr
                      key={entry.uid}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-5 py-3.5 font-mono tabular-nums text-slate-700 dark:text-slate-300 font-semibold">
                        #{idx + 1}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {entry.displayName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.skillLevel}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {ROLE_META[entry.role as keyof typeof ROLE_META]?.label || entry.role} ·{' '}
                        {entry.ageGroup} yrs
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700 dark:text-slate-300">
                        {entry.badges.join(' · ')}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums text-xs text-[var(--brand-accent-ink)] font-medium">
                        <span className="inline-flex items-center gap-1 justify-end">
                          <Flame className="w-3.5 h-3.5" />
                          {entry.streakDays}d
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums font-semibold text-[var(--brand-primary-ink)]">
                        <span className="inline-flex items-center gap-1 justify-end">
                          <Trophy className="w-3.5 h-3.5 text-[var(--brand-accent-ink)]" />
                          {entry.points.toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 12. MEMBERSHIP & FAMILY PLANS */}
      <section className="border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--brand-primary-ink)] font-display">
                11. Membership & Family Learning Plans
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
                Transparent plans for individual learners, homeschooling families, and partner
                institutions with parental safety controls included across every tier.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCertificateLookup}
              className="text-xs font-semibold text-[var(--brand-primary-ink)] hover:underline whitespace-nowrap shrink-0"
            >
              Verify a Certificate Code
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                name: 'Free Community',
                audience: 'For curious explorers',
                cadence: '₹0 / forever',
                limits: [
                  'Full 10-domain subject index access',
                  'Self-paced foundational courses',
                  '10 AI Mentor queries per day',
                  'Public Sanskrit & Knowledge Library',
                ],
              },
              {
                name: 'Gurukul Scholar',
                audience: 'For K–12 online schoolers',
                cadence: '₹999 / month',
                limits: [
                  'Unlimited live & recorded sessions',
                  'All 9-language AI Tutor modes & quizzes',
                  'Sports & Business Lab mentor reviews',
                  'Verified completion certificates',
                ],
              },
              {
                name: 'Homeschool Family Pro',
                audience: 'For parent-led households (up to 4 kids)',
                cadence: '₹1,799 / month',
                limits: [
                  'Unlimited custom weekly schedules',
                  'AI-generated multi-child lesson plans',
                  'Digital portfolio & assessment records',
                  'Dedicated homeschool mentor check-ins',
                ],
              },
              {
                name: 'Institution',
                audience: 'For Gurukuls & progressive schools',
                cadence: 'Custom annual license',
                limits: [
                  'School Admin & 9-role staff dashboards',
                  'Unlimited custom categories & courses',
                  'Batch attendance & rubric grading',
                  'Branded institutional certificates',
                ],
              },
            ].map((plan, i) => (
              <div
                key={plan.name}
                className={`p-6 rounded-xl border flex flex-col justify-between space-y-5 ${
                  i === 2
                    ? 'bg-slate-50 dark:bg-slate-900 border-[var(--brand-primary)]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-medium text-[var(--brand-accent-ink)]">
                      {plan.audience}
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--brand-primary-ink)] font-display mt-1">
                      {plan.name}
                    </h3>
                    <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
                      {plan.cadence}
                    </div>
                  </div>
                  <ul className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                    {plan.limits.map((lim) => (
                      <li key={lim} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand-accent-ink)] shrink-0 mt-0.5" />
                        <span>{lim}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    userProfile ? onOpenWorkspace('my-gurukul') : onSignIn()
                  }
                  className="w-full px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                >
                  {userProfile ? 'Manage in Workspace' : 'Get Started'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. JOIN & FOOTER */}
      <section className="border-t border-slate-200 dark:border-slate-800 bg-[var(--brand-primary)] text-white py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold font-display tracking-wide">
              Begin Your Holistic Learning Journey
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/80 leading-relaxed">
              Education for Life. Values for Generations. Skills for the Future. Sign in to save
              your personalized Gurukul dashboard, homeschooling schedule, mini-business projects,
              and AI study sessions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenWorkspace('my-gurukul')}
              className="px-5 py-3 text-sm font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Explore Workspace
            </button>
            {!userProfile && (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[var(--brand-accent)] rounded-lg hover:bg-[var(--brand-accent-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                <PlayCircle className="w-4 h-4" />
                Sign In with Google
              </button>
            )}
          </div>
        </div>
      </section>

      <footer className="bg-[var(--brand-deep)] text-slate-300 py-8 border-t border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="font-medium text-white">Learn. Live. Lead. Build Bharat.</div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenWorkspace('bharat-library')}
              className="hover:text-white transition-colors"
            >
              Knowledge Library
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkspace('my-homeschool')}
              className="hover:text-white transition-colors"
            >
              Homeschooling
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkspace('my-business-lab')}
              className="hover:text-white transition-colors"
            >
              Business Lab
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkspace('ai-assistant')}
              className="hover:text-white transition-colors"
            >
              AI Mentor
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
