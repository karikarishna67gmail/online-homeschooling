import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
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
  type SportsLog,
  type ThemeMode,
  type UserProfile,
  type WorkspaceSection,
} from './types';
import {
  SEED_CATEGORIES,
  SEED_COURSES,
  SEED_LEADERBOARD,
  SEED_LESSONS,
  SEED_LIVE_CLASSES,
  SEED_SUBJECTS,
} from './data/curriculumSeed';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Homepage } from './components/Homepage';
import { Workspace } from './components/Workspace';
import { CoursePlayerModal } from './components/CoursePlayerModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { LiveClassModal } from './components/LiveClassModal';
import { CertificateModal } from './components/CertificateModal';
import type { AIPrefillRequest } from './components/AIAssistantPanel';

function AppShell() {
  const [viewMode, setViewMode] = useState<'home' | 'workspace'>('home');
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('my-gurukul');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedLiveClass, setSelectedLiveClass] = useState<LiveClass | null>(null);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [activeCertificate, setActiveCertificate] = useState<Certificate | null>(null);
  const [aiPrefill, setAiPrefill] = useState<AIPrefillRequest | null>(null);
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('gurukul_theme_mode') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [colorPalette, setColorPalette] = useState<ColorPaletteId>(() => {
    try {
      const saved = localStorage.getItem('gurukul_color_palette') as ColorPaletteId | null;
      return saved || 'navy-saffron';
    } catch {
      return 'navy-saffron';
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  // Public curriculum collections (seeded fallback if Firestore empty)
  const [categories, setCategories] = useState<LearningCategory[]>(SEED_CATEGORIES);
  const [subjects, setSubjects] = useState<LearningSubject[]>(SEED_SUBJECTS);
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [lessons, setLessons] = useState<Lesson[]>(SEED_LESSONS);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>(SEED_LIVE_CLASSES);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(SEED_LEADERBOARD);

  // Authenticated user collections
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [homeschoolPlans, setHomeschoolPlans] = useState<HomeschoolPlan[]>([]);
  const [businessProjects, setBusinessProjects] = useState<BusinessProject[]>([]);
  const [sportsLogs, setSportsLogs] = useState<SportsLog[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [savedAISessions, setSavedAISessions] = useState<AISession[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);

  // 1. Test Firestore Connection on startup & sync theme attributes
  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
    document.documentElement.setAttribute('data-palette', colorPalette);
    try {
      localStorage.setItem('gurukul_theme_mode', themeMode);
      localStorage.setItem('gurukul_color_palette', colorPalette);
    } catch {
      // Ignore storage failures
    }
  }, [themeMode, colorPalette]);

  // 2. Auth Listener & Profile Bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setUserProfile(null);
        setIsAdmin(false);
        setEnrollments([]);
        setHomeschoolPlans([]);
        setBusinessProjects([]);
        setSportsLogs([]);
        setCertificates([]);
        setSavedAISessions([]);
        setUsersList([]);
        setAuthReady(true);
        return;
      }

      try {
        const isBootAdmin =
          Boolean(user.emailVerified) && user.email === BOOTSTRAPPED_ADMIN_EMAIL;
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        const userIsAdmin = isBootAdmin || (Boolean(user.emailVerified) && adminSnap.exists());
        setIsAdmin(userIsAdmin);

        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          const initialProfile: UserProfile = {
            uid: user.uid,
            displayName: (user.displayName || 'Gurukul Learner').slice(0, 120),
            email: (user.email || 'learner@bharatgurukul360.edu').slice(0, 200),
            role: userIsAdmin ? 'super_admin' : 'student',
            ageGroup: '12-14',
            preferredLanguage: 'English',
            parentalControlMode: 'guided_explorer',
            subscriptionTier: 'free_community',
          };
          await setDoc(userRef, {
            ...initialProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setUserProfile(initialProfile);

          // Initialize public leaderboard entry
          const ldrRef = doc(db, 'leaderboard', user.uid);
          const ldrSnap = await getDoc(ldrRef);
          if (!ldrSnap.exists()) {
            await setDoc(ldrRef, {
              uid: user.uid,
              displayName: initialProfile.displayName,
              role: initialProfile.role,
              ageGroup: initialProfile.ageGroup,
              points: 150,
              streakDays: 1,
              skillLevel: 'Gurukul Initiate',
              badges: ['Welcome Scholar'],
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          setUserProfile(userSnap.data() as UserProfile);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // 3. Public Catalog Subscriptions (query published items cleanly)
  useEffect(() => {
    const qCats = query(collection(db, 'categories'), where('isPublished', '==', true));
    const unsubCats = onSnapshot(
      qCats,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<LearningCategory, 'id'>) }))
            .sort((a, b) => a.orderIndex - b.orderIndex);
          setCategories(list);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
    );

    const qSubs = query(collection(db, 'subjects'), where('isPublished', '==', true));
    const unsubSubs = onSnapshot(
      qSubs,
      (snap) => {
        if (!snap.empty) {
          setSubjects(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LearningSubject, 'id'>) }))
          );
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'subjects')
    );

    const qCourses = query(collection(db, 'courses'), where('isPublished', '==', true));
    const unsubCourses = onSnapshot(
      qCourses,
      (snap) => {
        if (!snap.empty) {
          setCourses(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Course, 'id'>) })));
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'courses')
    );

    const qLessons = query(collection(db, 'lessons'), where('isPublished', '==', true));
    const unsubLessons = onSnapshot(
      qLessons,
      (snap) => {
        if (!snap.empty) {
          setLessons(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) })));
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'lessons')
    );

    const qLive = query(collection(db, 'liveClasses'), where('isPublished', '==', true));
    const unsubLive = onSnapshot(
      qLive,
      (snap) => {
        if (!snap.empty) {
          setLiveClasses(
            snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LiveClass, 'id'>) }))
          );
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'liveClasses')
    );

    const qLdr = query(collection(db, 'leaderboard'), where('points', '>=', 0));
    const unsubLdr = onSnapshot(
      qLdr,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<LeaderboardEntry, 'id'>) }))
            .sort((a, b) => b.points - a.points);
          setLeaderboard(list);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'leaderboard')
    );

    return () => {
      unsubCats();
      unsubSubs();
      unsubCourses();
      unsubLessons();
      unsubLive();
      unsubLdr();
    };
  }, []);

  // 4. Authenticated User Subscriptions (Strictly owner-scoped unless Admin)
  useEffect(() => {
    if (!authReady || !authUser) return;

    const uid = authUser.uid;

    const qEnr = isAdmin
      ? collection(db, 'enrollments')
      : query(collection(db, 'enrollments'), where('userId', '==', uid));
    const unsubEnr = onSnapshot(
      qEnr,
      (snap) => {
        setEnrollments(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enrollment, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'enrollments')
    );

    const qHs = isAdmin
      ? collection(db, 'homeschoolPlans')
      : query(collection(db, 'homeschoolPlans'), where('ownerId', '==', uid));
    const unsubHs = onSnapshot(
      qHs,
      (snap) => {
        setHomeschoolPlans(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<HomeschoolPlan, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'homeschoolPlans')
    );

    const qBiz = isAdmin
      ? collection(db, 'businessProjects')
      : query(collection(db, 'businessProjects'), where('ownerId', '==', uid));
    const unsubBiz = onSnapshot(
      qBiz,
      (snap) => {
        setBusinessProjects(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BusinessProject, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'businessProjects')
    );

    const qSports = isAdmin
      ? collection(db, 'sportsLogs')
      : query(collection(db, 'sportsLogs'), where('userId', '==', uid));
    const unsubSports = onSnapshot(
      qSports,
      (snap) => {
        setSportsLogs(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SportsLog, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'sportsLogs')
    );

    const qCerts = isAdmin
      ? collection(db, 'certificates')
      : query(collection(db, 'certificates'), where('userId', '==', uid));
    const unsubCerts = onSnapshot(
      qCerts,
      (snap) => {
        setCertificates(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Certificate, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'certificates')
    );

    const qAI = isAdmin
      ? collection(db, 'aiSessions')
      : query(collection(db, 'aiSessions'), where('userId', '==', uid));
    const unsubAI = onSnapshot(
      qAI,
      (snap) => {
        setSavedAISessions(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AISession, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'aiSessions')
    );

    let unsubUsers = () => {};
    if (isAdmin) {
      unsubUsers = onSnapshot(
        collection(db, 'users'),
        (snap) => {
          setUsersList(snap.docs.map((d) => d.data() as UserProfile));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'users')
      );
    }

    return () => {
      unsubEnr();
      unsubHs();
      unsubBiz();
      unsubSports();
      unsubCerts();
      unsubAI();
      unsubUsers();
    };
  }, [authReady, authUser, isAdmin]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setViewMode('home');
  };

  const handleEnrollCourse = async (course: Course) => {
    if (!authUser) return;
    const enrId = `${authUser.uid}_${course.id}`.slice(0, 128);
    try {
      await setDoc(doc(db, 'enrollments', enrId), {
        userId: authUser.uid,
        courseId: course.id,
        courseTitle: course.title.slice(0, 160),
        progressPercent: 0,
        completedLessonsCount: 0,
        attendancePercent: 100,
        quizScore: 0,
        teacherFeedback: '',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `enrollments/${enrId}`);
    }
  };

  const handleCompleteLesson = async (
    course: Course,
    nextCompletedCount: number,
    totalLessons: number
  ) => {
    if (!authUser || !userProfile) return;
    const enrId = `${authUser.uid}_${course.id}`.slice(0, 128);
    const pct = Math.min(100, Math.round((nextCompletedCount / totalLessons) * 100));
    try {
      await updateDoc(doc(db, 'enrollments', enrId), {
        completedLessonsCount: nextCompletedCount,
        progressPercent: pct,
        quizScore: Math.max(85, pct),
        status: pct >= 100 ? 'completed' : 'active',
        updatedAt: serverTimestamp(),
      });

      const currentLdr = leaderboard.find((l) => l.uid === authUser.uid);
      const nextPoints = (currentLdr?.points ?? 150) + 50;
      await setDoc(doc(db, 'leaderboard', authUser.uid), {
        uid: authUser.uid,
        displayName: userProfile.displayName,
        role: userProfile.role,
        ageGroup: userProfile.ageGroup,
        points: nextPoints,
        streakDays: Math.max(1, currentLdr?.streakDays ?? 1),
        skillLevel: nextPoints >= 1000 ? 'Gurukul Scholar' : 'Rising Explorer',
        badges: currentLdr?.badges ?? ['Active Learner'],
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enrollments/${enrId}`);
    }
  };

  const handleUpdateProfileSettings = async (updates: Partial<UserProfile>) => {
    if (!authUser || !userProfile) return;
    const next = { ...userProfile, ...updates };
    try {
      await updateDoc(doc(db, 'users', authUser.uid), {
        displayName: next.displayName.slice(0, 120),
        ageGroup: next.ageGroup,
        preferredLanguage: next.preferredLanguage.slice(0, 40),
        parentalControlMode: next.parentalControlMode,
        updatedAt: serverTimestamp(),
      });
      setUserProfile(next);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${authUser.uid}`);
    }
  };

  const handleSaveAISession = async (
    session: Omit<AISession, 'id' | 'userId' | 'createdAt'>
  ) => {
    if (!authUser) return;
    try {
      await addDoc(collection(db, 'aiSessions'), {
        userId: authUser.uid,
        mode: session.mode,
        ageGroup: session.ageGroup,
        language: session.language.slice(0, 40),
        prompt: session.prompt.slice(0, 1000),
        responseText: session.responseText.slice(0, 6000),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'aiSessions');
    }
  };

  const handleRequestAI = (
    text: string,
    mode: 'explain' | 'study_plan' | 'quiz' | 'chat' = 'explain'
  ) => {
    setAiPrefill({ text, mode, nonce: Date.now() });
    setActiveSection('ai-assistant');
    setViewMode('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogLiveAttendance = async (liveClass: LiveClass) => {
    if (!authUser || !userProfile) return;
    try {
      const currentLdr = leaderboard.find((l) => l.uid === authUser.uid);
      const nextPoints = Math.min(1000000, (currentLdr?.points ?? 150) + 25);
      const existingBadges = currentLdr?.badges ?? ['Welcome Scholar'];
      const nextBadges = existingBadges.includes('Live Session Scholar')
        ? existingBadges
        : [...existingBadges.slice(0, 14), 'Live Session Scholar'];
      await setDoc(doc(db, 'leaderboard', authUser.uid), {
        uid: authUser.uid,
        displayName: userProfile.displayName.slice(0, 120),
        role: currentLdr?.role ?? userProfile.role,
        ageGroup: userProfile.ageGroup,
        points: nextPoints,
        streakDays: Math.max(1, currentLdr?.streakDays ?? 1),
        skillLevel: nextPoints >= 1000 ? 'Gurukul Scholar' : 'Rising Explorer',
        badges: nextBadges,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `leaderboard/${authUser.uid}`);
    }
  };

  const completedFallbackCertificates: Certificate[] =
    authUser && userProfile
      ? enrollments
          .filter(
            (e) =>
              e.progressPercent >= 100 &&
              !certificates.some(
                (c) => c.courseTitle.toLowerCase() === e.courseTitle.toLowerCase()
              )
          )
          .map((e) => {
            const matchedCourse = courses.find((c) => c.id === e.courseId);
            const matchedCat = categories.find(
              (cat) => cat.id === matchedCourse?.categoryId
            );
            return {
              id: `cert-preview-${e.courseId}`,
              userId: authUser.uid,
              recipientName: userProfile.displayName,
              courseTitle: e.courseTitle,
              categoryName: matchedCat?.name ?? 'Holistic Studies',
              issuedBy: 'Gurukul Academic Council',
              issueDate: new Date().toISOString().slice(0, 10),
              verificationCode: `GUR-${e.courseId.slice(-6).toUpperCase()}`,
              status: 'issued',
            };
          })
      : [];

  const allDisplayCertificates = [...certificates, ...completedFallbackCertificates];

  const handleOpenCertificate = (cert: Certificate | null) => {
    setActiveCertificate(cert);
    setCertModalOpen(true);
  };

  const handleViewCompletionCertificate = (course: Course) => {
    const existing = allDisplayCertificates.find(
      (c) => c.courseTitle.toLowerCase() === course.title.toLowerCase()
    );
    if (existing) {
      handleOpenCertificate(existing);
      return;
    }
    const matchedCat = categories.find((cat) => cat.id === course.categoryId);
    handleOpenCertificate({
      id: `cert-preview-${course.id}`,
      userId: authUser?.uid || 'guest',
      recipientName: userProfile?.displayName || 'Gurukul Learner',
      courseTitle: course.title,
      categoryName: matchedCat?.name || 'Holistic Studies',
      issuedBy: 'Gurukul Academic Council',
      issueDate: new Date().toISOString().slice(0, 10),
      verificationCode: `GUR-${course.id.slice(-6).toUpperCase()}`,
      status: 'issued',
    });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-20 lg:pb-0 transition-colors">
      <Header
        viewMode={viewMode}
        setViewMode={setViewMode}
        setActiveSection={setActiveSection}
        userProfile={userProfile}
        authLoading={!authReady}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {authError && (
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-800 dark:text-red-200 flex items-center justify-between">
            <span>{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError('')}
              className="font-semibold hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {viewMode === 'home' ? (
        <Homepage
          categories={categories}
          courses={courses}
          liveClasses={liveClasses}
          leaderboard={leaderboard}
          userProfile={userProfile}
          savedAISessions={savedAISessions}
          themeMode={themeMode}
          colorPalette={colorPalette}
          onChangeThemeMode={setThemeMode}
          onChangePalette={setColorPalette}
          onOpenWorkspace={(section) => {
            if (section) setActiveSection(section);
            setViewMode('workspace');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCourse={(course) => setSelectedCourse(course)}
          onOpenLiveClass={(liveClass) => setSelectedLiveClass(liveClass)}
          onOpenCertificateLookup={() => handleOpenCertificate(allDisplayCertificates[0] ?? null)}
          onSignIn={handleSignIn}
          onSaveAISession={authUser ? handleSaveAISession : undefined}
        />
      ) : (
        <Workspace
          activeSection={activeSection}
          setActiveSection={setActiveSection}
          userProfile={userProfile}
          isAdmin={isAdmin}
          categories={categories}
          subjects={subjects}
          courses={courses}
          lessons={lessons}
          liveClasses={liveClasses}
          enrollments={enrollments}
          homeschoolPlans={homeschoolPlans}
          businessProjects={businessProjects}
          sportsLogs={sportsLogs}
          certificates={allDisplayCertificates}
          leaderboard={leaderboard}
          usersList={usersList}
          savedAISessions={savedAISessions}
          themeMode={themeMode}
          colorPalette={colorPalette}
          onChangeThemeMode={setThemeMode}
          onChangePalette={setColorPalette}
          onSignIn={handleSignIn}
          onOpenCourse={(course) => setSelectedCourse(course)}
          onOpenLiveClass={(liveClass) => setSelectedLiveClass(liveClass)}
          onOpenCertificate={handleOpenCertificate}
          aiPrefill={aiPrefill}
          onRequestAI={handleRequestAI}
          onUpdateProfileSettings={handleUpdateProfileSettings}
          onSaveAISession={handleSaveAISession}
        />
      )}

      {selectedCourse && (
        <CoursePlayerModal
          course={selectedCourse}
          lessons={lessons.filter((l) => l.courseId === selectedCourse.id)}
          enrollment={enrollments.find((e) => e.courseId === selectedCourse.id)}
          isSignedIn={Boolean(authUser)}
          onClose={() => setSelectedCourse(null)}
          onEnroll={handleEnrollCourse}
          onCompleteLesson={handleCompleteLesson}
          onSignInPrompt={handleSignIn}
          onAskAIForLesson={(topic, mode) => {
            setSelectedCourse(null);
            handleRequestAI(topic, mode);
          }}
          onViewCompletionCertificate={(course) => {
            setSelectedCourse(null);
            handleViewCompletionCertificate(course);
          }}
        />
      )}

      {selectedLiveClass && (
        <LiveClassModal
          liveClass={selectedLiveClass}
          isSignedIn={Boolean(authUser)}
          onClose={() => setSelectedLiveClass(null)}
          onAskAIToPrepare={(topic) => handleRequestAI(topic, 'study_plan')}
          onMarkAttended={handleLogLiveAttendance}
          onSignInPrompt={handleSignIn}
        />
      )}

      {certModalOpen && (
        <CertificateModal
          certificate={activeCertificate}
          allCertificates={allDisplayCertificates}
          onClose={() => setCertModalOpen(false)}
        />
      )}

      <MobileBottomNav
        viewMode={viewMode}
        activeSection={activeSection}
        setViewMode={setViewMode}
        setActiveSection={setActiveSection}
        userProfile={userProfile}
        isAdmin={isAdmin}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        themeMode={themeMode}
        colorPalette={colorPalette}
        onChangeThemeMode={setThemeMode}
        onChangePalette={setColorPalette}
      />

      <ThemeSwitcher
        themeMode={themeMode}
        colorPalette={colorPalette}
        onChangeThemeMode={setThemeMode}
        onChangePalette={setColorPalette}
        variant="floating"
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
