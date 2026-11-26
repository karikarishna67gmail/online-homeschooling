export type UserRole =
  | 'super_admin'
  | 'school_admin'
  | 'teacher'
  | 'parent'
  | 'student'
  | 'homeschool_family'
  | 'sports_coach'
  | 'entrepreneurship_mentor'
  | 'content_creator';

export type AgeGroup = '3-5' | '6-8' | '9-11' | '12-14' | '15-18' | '18+';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type ParentalControlMode =
  | 'strict_child_safe'
  | 'guided_explorer'
  | 'young_entrepreneur';

export type SubscriptionTier =
  | 'free_community'
  | 'gurukul_scholar'
  | 'homeschool_family_pro'
  | 'institution';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
  ageGroup: AgeGroup;
  preferredLanguage: string;
  parentalControlMode: ParentalControlMode;
  subscriptionTier: SubscriptionTier;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeaderboardEntry {
  id?: string;
  uid: string;
  displayName: string;
  role: string;
  ageGroup: AgeGroup;
  points: number;
  streakDays: number;
  skillLevel: string;
  badges: string[];
  updatedAt?: unknown;
}

export interface LearningCategory {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  iconKey: string;
  orderIndex: number;
  isPublished: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LearningSubject {
  id: string;
  categoryId: string;
  subcategory: string;
  name: string;
  description: string;
  ageGroups: AgeGroup[];
  levels: SkillLevel[];
  isPublished: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Course {
  id: string;
  title: string;
  categoryId: string;
  subjectId: string;
  ageGroup: AgeGroup;
  level: SkillLevel;
  instructorName: string;
  durationHours: number;
  description: string;
  syllabusSummary: string;
  isPopular: boolean;
  isPublished: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  orderIndex: number;
  lessonType: 'video' | 'reading' | 'live' | 'activity' | 'quiz';
  durationMinutes: number;
  contentSummary: string;
  resourceUrl: string;
  isPublished: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LiveClass {
  id: string;
  title: string;
  subjectName: string;
  teacherName: string;
  ageGroup: AgeGroup;
  scheduledTime: string;
  durationMinutes: number;
  status: 'scheduled' | 'live' | 'recorded';
  isPublished: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  progressPercent: number;
  completedLessonsCount: number;
  attendancePercent: number;
  quizScore: number;
  teacherFeedback: string;
  status: 'active' | 'completed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HomeschoolPlan {
  id: string;
  ownerId: string;
  childName: string;
  ageGroup: AgeGroup;
  gradeLabel: string;
  focusAreas: string[];
  dailyHours: number;
  weeklyScheduleText: string;
  portfolioCount: number;
  status: 'active' | 'paused' | 'archived';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BusinessProject {
  id: string;
  ownerId: string;
  ventureName: string;
  category: string;
  problemSolved: string;
  targetCustomers: string;
  budgetInr: number;
  revenueInr: number;
  stage: 'idea' | 'prototype' | 'launched' | 'pitched';
  mentorFeedback: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SportsLog {
  id: string;
  userId: string;
  sportName: string;
  sessionMinutes: number;
  drillFocus: string;
  fitnessMetric: string;
  coachFeedback: string;
  loggedDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Certificate {
  id: string;
  userId: string;
  recipientName: string;
  courseTitle: string;
  categoryName: string;
  issuedBy: string;
  issueDate: string;
  verificationCode: string;
  status: 'issued' | 'revoked';
  createdAt?: unknown;
}

export interface AISession {
  id: string;
  userId: string;
  mode: 'explain' | 'study_plan' | 'quiz' | 'chat';
  ageGroup: AgeGroup;
  language: string;
  prompt: string;
  responseText: string;
  createdAt?: unknown;
}

export type WorkspaceSection =
  | 'my-gurukul'
  | 'my-homeschool'
  | 'my-business-lab'
  | 'my-sports-academy'
  | 'my-sanskrit-shastra'
  | 'my-skill-academy'
  | 'my-innovation-lab'
  | 'my-career-path'
  | 'my-life-academy'
  | 'bharat-library'
  | 'lms-catalog'
  | 'ai-assistant'
  | 'admin-panel';

export const ROLE_META: Record<
  UserRole,
  { label: string; summary: string; permissions: string[] }
> = {
  super_admin: {
    label: 'Super Admin',
    summary: 'Platform-wide governance, unlimited categories, user roles, subscriptions, and analytics.',
    permissions: ['All Categories & Subjects CRUD', 'Course & Lesson Publishing', 'Role & Subscription Assignment', 'Certificates & Reports'],
  },
  school_admin: {
    label: 'School Administrator',
    summary: 'Institutional batch orchestration, teacher assignments, live classes, and academic standards.',
    permissions: ['Curriculum & Course Management', 'Live Class Scheduling', 'Student Attendance & Reports', 'Certificate Issuance'],
  },
  teacher: {
    label: 'Teacher & Mentor',
    summary: 'Host live classes, review student progress, grade quizzes, and guide inquiry-based learning.',
    permissions: ['Host Live & Recorded Classes', 'Provide Student Feedback', 'Review Assignments & Quizzes', 'Lesson Authoring'],
  },
  parent: {
    label: 'Parent',
    summary: 'Monitor child learning streaks, manage AI safety controls, and review portfolio milestones.',
    permissions: ['Child Progress & Attendance View', 'AI Parental Safety Controls', 'Certificate Verification', 'Mentor Messaging'],
  },
  student: {
    label: 'Student',
    summary: 'Personalized Gurukul dashboard with courses, quizzes, streaks, badges, and AI Mentor.',
    permissions: ['Enroll & Complete Lessons', 'AI Learning Assistant', 'Business & Innovation Labs', 'Earn XP & Certificates'],
  },
  homeschool_family: {
    label: 'Homeschooling Family',
    summary: 'Design custom age-wise schedules, AI-generated lesson plans, and parent-led learning portfolios.',
    permissions: ['Custom Learning Plans CRUD', 'Weekly Schedule Builder', 'Portfolio Tracking', 'AI Lesson Plan Generator'],
  },
  sports_coach: {
    label: 'Sports Coach',
    summary: 'Track athlete drills, yoga and pranayama discipline, nutrition metrics, and competition prep.',
    permissions: ['Athlete Training Logs', 'Fitness Challenge Tracking', 'Coach Evaluation Notes', 'Sports Achievements'],
  },
  entrepreneurship_mentor: {
    label: 'Entrepreneurship Mentor',
    summary: 'Coach young founders through mini-businesses, financial budgeting, branding, and startup pitches.',
    permissions: ['Review Student Ventures', 'Budget & Revenue Analytics', 'Startup Challenge Judging', 'Mentor Feedback'],
  },
  content_creator: {
    label: 'Content Creator',
    summary: 'Author video lessons, downloadable PDF worksheets, and bilingual cultural stories.',
    permissions: ['Upload Study Resources', 'Draft Lessons & Worksheets', 'Submit Curriculum Units', 'Knowledge Library Contributions'],
  },
};

export const AGE_GROUPS: { id: AgeGroup; label: string; title: string }[] = [
  { id: '3-5', label: '3–5 yrs', title: 'Early Childhood' },
  { id: '6-8', label: '6–8 yrs', title: 'Foundation' },
  { id: '9-11', label: '9–11 yrs', title: 'Preparatory' },
  { id: '12-14', label: '12–14 yrs', title: 'Middle School' },
  { id: '15-18', label: '15–18 yrs', title: 'Secondary' },
  { id: '18+', label: '18+ yrs', title: 'Young Entrepreneurs' },
];

export const BOOTSTRAPPED_ADMIN_EMAIL = 'karikarishna67@gmail.com';

export type ThemeMode = 'light' | 'dark';

export type ColorPaletteId =
  | 'navy-saffron'
  | 'emerald-gold'
  | 'indigo-terracotta'
  | 'crimson-marigold'
  | 'teal-amber'
  | 'slate-copper';

export interface ColorPaletteOption {
  id: ColorPaletteId;
  name: string;
  primarySwatch: string;
  accentSwatch: string;
}

export const COLOR_PALETTES: ColorPaletteOption[] = [
  {
    id: 'navy-saffron',
    name: 'Royal Navy & Saffron',
    primarySwatch: '#0B1F3A',
    accentSwatch: '#E06D1B',
  },
  {
    id: 'emerald-gold',
    name: 'Tapovan Emerald & Gold',
    primarySwatch: '#0F3D2E',
    accentSwatch: '#C58B1B',
  },
  {
    id: 'indigo-terracotta',
    name: 'Nalanda Indigo & Terracotta',
    primarySwatch: '#1E2761',
    accentSwatch: '#C84B31',
  },
  {
    id: 'crimson-marigold',
    name: 'Kashi Crimson & Marigold',
    primarySwatch: '#5B1424',
    accentSwatch: '#D97706',
  },
  {
    id: 'teal-amber',
    name: 'Dakshin Teal & Amber',
    primarySwatch: '#0D4A54',
    accentSwatch: '#D96B27',
  },
  {
    id: 'slate-copper',
    name: 'Vedic Slate & Copper',
    primarySwatch: '#1E293B',
    accentSwatch: '#B45309',
  },
];

