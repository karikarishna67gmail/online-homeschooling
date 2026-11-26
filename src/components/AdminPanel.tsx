import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Database,
  Award,
  Users,
  BookOpen,
  Video,
  BarChart3,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import {
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  collection,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
  sanitizeId,
  uploadLearningResource,
} from '../lib/firebase';
import {
  SEED_CATEGORIES,
  SEED_SUBJECTS,
  SEED_COURSES,
  SEED_LESSONS,
  SEED_LIVE_CLASSES,
  SEED_LEADERBOARD,
} from '../data/curriculumSeed';
import {
  AGE_GROUPS,
  ROLE_META,
  type AgeGroup,
  type Certificate,
  type Course,
  type LearningCategory,
  type LearningSubject,
  type Lesson,
  type LiveClass,
  type SkillLevel,
  type SubscriptionTier,
  type UserProfile,
  type UserRole,
} from '../types';

interface AdminPanelProps {
  currentUserUid: string;
  isAdmin: boolean;
  categories: LearningCategory[];
  subjects: LearningSubject[];
  courses: Course[];
  lessons: Lesson[];
  liveClasses: LiveClass[];
  usersList: UserProfile[];
  certificates: Certificate[];
}

type AdminTab =
  | 'overview'
  | 'categories'
  | 'courses'
  | 'live'
  | 'users'
  | 'certificates';

const inputCls =
  'w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500';
const selectCompactCls =
  'px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUserUid,
  isAdmin,
  categories,
  subjects,
  courses,
  lessons,
  liveClasses,
  usersList,
  certificates,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Category Form
  const [catName, setCatName] = useState('');
  const [catSubtitle, setCatSubtitle] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Subject Form
  const [subCategoryId, setSubCategoryId] = useState(categories[0]?.id || 'cat-academic');
  const [subGroupName, setSubGroupName] = useState('');
  const [subName, setSubName] = useState('');
  const [subDesc, setSubDesc] = useState('');

  // Course Form
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCatId, setCourseCatId] = useState(categories[0]?.id || 'cat-academic');
  const [courseSubId, setCourseSubId] = useState(subjects[0]?.id || 'sub-vedic-math');
  const [courseAge, setCourseAge] = useState<AgeGroup>('12-14');
  const [courseLevel, setCourseLevel] = useState<SkillLevel>('Beginner');
  const [courseInstructor, setCourseInstructor] = useState('');
  const [courseHours, setCourseHours] = useState(12);
  const [courseDesc, setCourseDesc] = useState('');

  // Lesson Form
  const [lessonCourseId, setLessonCourseId] = useState(courses[0]?.id || 'crs-sulba-geometry');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonType, setLessonType] = useState<'video' | 'reading' | 'live' | 'activity' | 'quiz'>('video');
  const [lessonMinutes, setLessonMinutes] = useState(25);
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonResourceUrl, setLessonResourceUrl] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);

  // Live Class Form
  const [liveTitle, setLiveTitle] = useState('');
  const [liveSubject, setLiveSubject] = useState('');
  const [liveTeacher, setLiveTeacher] = useState('');
  const [liveAge, setLiveAge] = useState<AgeGroup>('12-14');
  const [liveTime, setLiveTime] = useState('Friday · 17:00 IST');
  const [liveStatus, setLiveStatus] = useState<'scheduled' | 'live' | 'recorded'>('scheduled');

  // Certificate Form
  const [certUserId, setCertUserId] = useState(currentUserUid);
  const [certRecipient, setCertRecipient] = useState('');
  const [certCourse, setCertCourse] = useState('');
  const [certCategory, setCertCategory] = useState('Academic Education');

  if (!isAdmin) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-display">
          Administrator Permissions Required
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Sign in with the platform administrator account to manage categories, courses, users, live classes, and certificates.
        </p>
      </div>
    );
  }

  const notifySuccess = (msg: string) => {
    setErrorMsg('');
    setStatusMsg(msg);
  };

  const handleSeedDatabase = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      for (const c of SEED_CATEGORIES) {
        await setDoc(doc(db, 'categories', c.id), {
          name: c.name,
          slug: c.slug,
          subtitle: c.subtitle,
          description: c.description,
          iconKey: c.iconKey,
          orderIndex: c.orderIndex,
          isPublished: true,
          createdBy: currentUserUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const s of SEED_SUBJECTS) {
        await setDoc(doc(db, 'subjects', s.id), {
          categoryId: s.categoryId,
          subcategory: s.subcategory,
          name: s.name,
          description: s.description,
          ageGroups: s.ageGroups,
          levels: s.levels,
          isPublished: true,
          createdBy: currentUserUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const crs of SEED_COURSES) {
        await setDoc(doc(db, 'courses', crs.id), {
          title: crs.title,
          categoryId: crs.categoryId,
          subjectId: crs.subjectId,
          ageGroup: crs.ageGroup,
          level: crs.level,
          instructorName: crs.instructorName,
          durationHours: crs.durationHours,
          description: crs.description,
          syllabusSummary: crs.syllabusSummary,
          isPopular: crs.isPopular,
          isPublished: true,
          createdBy: currentUserUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const l of SEED_LESSONS) {
        await setDoc(doc(db, 'lessons', l.id), {
          courseId: l.courseId,
          title: l.title,
          orderIndex: l.orderIndex,
          lessonType: l.lessonType,
          durationMinutes: l.durationMinutes,
          contentSummary: l.contentSummary,
          resourceUrl: l.resourceUrl || '',
          isPublished: true,
          createdBy: currentUserUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const lc of SEED_LIVE_CLASSES) {
        await setDoc(doc(db, 'liveClasses', lc.id), {
          title: lc.title,
          subjectName: lc.subjectName,
          teacherName: lc.teacherName,
          ageGroup: lc.ageGroup,
          scheduledTime: lc.scheduledTime,
          durationMinutes: lc.durationMinutes,
          status: lc.status,
          isPublished: true,
          createdBy: currentUserUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const ldr of SEED_LEADERBOARD) {
        await setDoc(doc(db, 'leaderboard', ldr.uid), {
          uid: ldr.uid,
          displayName: ldr.displayName,
          role: ldr.role,
          ageGroup: ldr.ageGroup,
          points: ldr.points,
          streakDays: ldr.streakDays,
          skillLevel: ldr.skillLevel,
          badges: ldr.badges,
          updatedAt: serverTimestamp(),
        });
      }
      notifySuccess('Synced full sample curriculum, live classes, and leaderboard to Firestore.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, 'curriculum-seed');
      } catch (wrapped) {
        setErrorMsg(wrapped instanceof Error ? wrapped.message : 'Seed failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setBusy(true);
    const id = sanitizeId(`cat-${catName}-${Date.now().toString().slice(-4)}`);
    const slug = sanitizeId(catName);
    try {
      await setDoc(doc(db, 'categories', id), {
        name: catName.trim().slice(0, 100),
        slug,
        subtitle: (catSubtitle.trim() || 'Custom learning track').slice(0, 160),
        description: (catDesc.trim() || 'Managed through the Admin Panel.').slice(0, 600),
        iconKey: 'book',
        orderIndex: categories.length + 1,
        isPublished: true,
        createdBy: currentUserUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCatName('');
      setCatSubtitle('');
      setCatDesc('');
      notifySuccess(`Category "${catName}" added to Firestore.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `categories/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    setBusy(true);
    const id = sanitizeId(`sub-${subName}-${Date.now().toString().slice(-4)}`);
    try {
      await setDoc(doc(db, 'subjects', id), {
        categoryId: subCategoryId,
        subcategory: (subGroupName.trim() || 'General').slice(0, 100),
        name: subName.trim().slice(0, 120),
        description: (subDesc.trim() || 'Structured subject module.').slice(0, 600),
        ageGroups: ['9-11', '12-14', '15-18'],
        levels: ['Beginner', 'Intermediate', 'Advanced'],
        isPublished: true,
        createdBy: currentUserUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubGroupName('');
      setSubName('');
      setSubDesc('');
      notifySuccess(`Subject "${subName}" added under ${subCategoryId}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `subjects/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseInstructor.trim()) return;
    setBusy(true);
    const id = sanitizeId(`crs-${courseTitle}-${Date.now().toString().slice(-4)}`);
    try {
      await setDoc(doc(db, 'courses', id), {
        title: courseTitle.trim().slice(0, 160),
        categoryId: courseCatId,
        subjectId: courseSubId,
        ageGroup: courseAge,
        level: courseLevel,
        instructorName: courseInstructor.trim().slice(0, 120),
        durationHours: Math.max(1, Math.min(500, Number(courseHours) || 10)),
        description: (courseDesc.trim() || 'Comprehensive guided course.').slice(0, 1000),
        syllabusSummary: 'Custom modules managed in LMS.',
        isPopular: true,
        isPublished: true,
        createdBy: currentUserUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCourseTitle('');
      setCourseInstructor('');
      setCourseDesc('');
      notifySuccess(`Course "${courseTitle}" published.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `courses/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const url = await uploadLearningResource(file, 'lesson-materials');
      setLessonResourceUrl(url.slice(0, 500));
      notifySuccess(`Uploaded ${file.name} to Firebase Storage.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Storage upload note: ${err.message}. You can also paste any verified PDF/Video URL directly.`
          : 'Upload failed.'
      );
    } finally {
      setUploadingFile(false);
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle.trim()) return;
    setBusy(true);
    const existingCount = lessons.filter((l) => l.courseId === lessonCourseId).length;
    const id = sanitizeId(`les-${lessonTitle}-${Date.now().toString().slice(-4)}`);
    try {
      await setDoc(doc(db, 'lessons', id), {
        courseId: lessonCourseId,
        title: lessonTitle.trim().slice(0, 160),
        orderIndex: existingCount + 1,
        lessonType,
        durationMinutes: Math.max(1, Math.min(360, Number(lessonMinutes) || 20)),
        contentSummary: (lessonSummary.trim() || 'Lesson study notes and guided exercises.').slice(0, 1500),
        resourceUrl: lessonResourceUrl.trim().slice(0, 500),
        isPublished: true,
        createdBy: currentUserUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setLessonTitle('');
      setLessonSummary('');
      setLessonResourceUrl('');
      notifySuccess(`Lesson "${lessonTitle}" added to course.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `lessons/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleAddLiveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveTitle.trim() || !liveTeacher.trim()) return;
    setBusy(true);
    const id = sanitizeId(`live-${Date.now()}`);
    try {
      await setDoc(doc(db, 'liveClasses', id), {
        title: liveTitle.trim().slice(0, 160),
        subjectName: (liveSubject.trim() || 'General Studies').slice(0, 120),
        teacherName: liveTeacher.trim().slice(0, 120),
        ageGroup: liveAge,
        scheduledTime: liveTime.trim().slice(0, 80),
        durationMinutes: 45,
        status: liveStatus,
        isPublished: true,
        createdBy: currentUserUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setLiveTitle('');
      setLiveSubject('');
      setLiveTeacher('');
      notifySuccess(`Live class "${liveTitle}" scheduled.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `liveClasses/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateUserRole = async (uid: string, role: UserRole, tier: SubscriptionTier) => {
    try {
      await updateDoc(doc(db, 'users', uid), {
        role,
        subscriptionTier: tier,
        updatedAt: serverTimestamp(),
      });
      notifySuccess(`Updated user ${uid} to ${ROLE_META[role].label}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const handleIssueCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certRecipient.trim() || !certCourse.trim()) return;
    setBusy(true);
    const refDoc = doc(collection(db, 'certificates'));
    const code = `GUR-${Date.now().toString().slice(-6)}`;
    try {
      await setDoc(refDoc, {
        userId: certUserId.trim() || currentUserUid,
        recipientName: certRecipient.trim().slice(0, 120),
        courseTitle: certCourse.trim().slice(0, 160),
        categoryName: certCategory.trim().slice(0, 100),
        issuedBy: 'Gurukul Academic Council',
        issueDate: new Date().toISOString().slice(0, 10),
        verificationCode: code,
        status: 'issued',
        createdAt: serverTimestamp(),
      });
      setCertRecipient('');
      setCertCourse('');
      notifySuccess(`Issued certificate ${code}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `certificates/${refDoc.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteDoc = async (collectionName: string, docId: string) => {
    try {
      await deleteDoc(doc(db, collectionName, docId));
      notifySuccess(`Removed ${docId} from ${collectionName}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${collectionName}/${docId}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--brand-primary-ink)] font-display">
            Platform Administration Console
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Add unlimited categories, subcategories, subjects, courses, lessons, live classes, and certificates.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={handleSeedDatabase}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[var(--brand-accent)] rounded-lg hover:bg-[var(--brand-accent-hover)] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
          Sync Sample Curriculum to Firestore
        </button>
      </div>

      {statusMsg && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 rounded-lg text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-800 dark:text-red-200">
          {errorMsg}
        </div>
      )}

      {/* Admin Tab Controls */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
        {(
          [
            { id: 'overview', label: 'Analytics & Reports', icon: BarChart3 },
            { id: 'categories', label: 'Categories & Subjects', icon: BookOpen },
            { id: 'courses', label: 'Courses & Lessons', icon: Upload },
            { id: 'live', label: 'Live Classes', icon: Video },
            { id: 'users', label: 'Users & Subscriptions', icon: Users },
            { id: 'certificates', label: 'Certificates', icon: Award },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-white dark:bg-slate-800 text-[var(--brand-primary-ink)] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Active Categories', value: categories.length },
            { label: 'Subjects Indexed', value: subjects.length },
            { label: 'Published Courses', value: courses.length },
            { label: 'Curriculum Lessons', value: lessons.length },
            { label: 'Live & Recorded Classes', value: liveClasses.length },
            { label: 'Registered Users', value: usersList.length },
            { label: 'Certificates Issued', value: certificates.length },
            { label: 'Age Bands Covered', value: 6 },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</div>
              <div className="text-2xl font-bold text-[var(--brand-primary-ink)] font-mono tabular-nums mt-1.5">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Categories & Subjects */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
              Add Learning Category
            </h3>
            <form onSubmit={handleAddCategory} className="space-y-3">
              <input
                type="text"
                required
                maxLength={100}
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Category name (e.g. Vedic Astronomy)"
                className={inputCls}
              />
              <input
                type="text"
                maxLength={160}
                value={catSubtitle}
                onChange={(e) => setCatSubtitle(e.target.value)}
                placeholder="Subtitle"
                className={inputCls}
              />
              <textarea
                rows={2}
                maxLength={600}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Description"
                className={inputCls}
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Category
              </button>
            </form>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 max-h-64 overflow-y-auto">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 p-2.5 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {c.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{c.id}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDoc('categories', c.id)}
                    aria-label={`Delete ${c.name}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
              Add Subcategory & Subject
            </h3>
            <form onSubmit={handleAddSubject} className="space-y-3">
              <select
                value={subCategoryId}
                onChange={(e) => setSubCategoryId(e.target.value)}
                className={inputCls}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                maxLength={100}
                value={subGroupName}
                onChange={(e) => setSubGroupName(e.target.value)}
                placeholder="Subcategory label (e.g. Classical Sciences)"
                className={inputCls}
              />
              <input
                type="text"
                required
                maxLength={120}
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="Subject title (e.g. Quantum Logic & Nyaya)"
                className={inputCls}
              />
              <textarea
                rows={2}
                maxLength={600}
                value={subDesc}
                onChange={(e) => setSubDesc(e.target.value)}
                placeholder="Subject description"
                className={inputCls}
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Subject
              </button>
            </form>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 max-h-64 overflow-y-auto">
              {subjects.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 p-2.5 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {s.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {s.subcategory} · {s.categoryId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDoc('subjects', s.id)}
                    aria-label={`Delete ${s.name}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Courses & Lessons */}
      {tab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
              Create Course
            </h3>
            <form onSubmit={handleAddCourse} className="space-y-3">
              <input
                type="text"
                required
                maxLength={160}
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Course title"
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={courseCatId}
                  onChange={(e) => setCourseCatId(e.target.value)}
                  className={selectCompactCls}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={courseSubId}
                  onChange={(e) => setCourseSubId(e.target.value)}
                  className={selectCompactCls}
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <select
                  value={courseAge}
                  onChange={(e) => setCourseAge(e.target.value as AgeGroup)}
                  className={selectCompactCls}
                >
                  {AGE_GROUPS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
                <select
                  value={courseLevel}
                  onChange={(e) => setCourseLevel(e.target.value as SkillLevel)}
                  className={selectCompactCls}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={courseHours}
                  onChange={(e) => setCourseHours(Number(e.target.value))}
                  placeholder="Hours"
                  className={`${selectCompactCls} tabular-nums`}
                />
              </div>
              <input
                type="text"
                required
                maxLength={120}
                value={courseInstructor}
                onChange={(e) => setCourseInstructor(e.target.value)}
                placeholder="Instructor / Acharya name"
                className={inputCls}
              />
              <textarea
                rows={2}
                maxLength={1000}
                value={courseDesc}
                onChange={(e) => setCourseDesc(e.target.value)}
                placeholder="Course description"
                className={inputCls}
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Publish Course
              </button>
            </form>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
              Add Lesson & Upload Study Resource
            </h3>
            <form onSubmit={handleAddLesson} className="space-y-3">
              <select
                value={lessonCourseId}
                onChange={(e) => setLessonCourseId(e.target.value)}
                className={inputCls}
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                maxLength={160}
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="Lesson title"
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={lessonType}
                  onChange={(e) =>
                    setLessonType(
                      e.target.value as 'video' | 'reading' | 'live' | 'activity' | 'quiz'
                    )
                  }
                  className={selectCompactCls}
                >
                  <option value="video">Video Lesson</option>
                  <option value="reading">Reading / PDF</option>
                  <option value="activity">Practical Activity</option>
                  <option value="quiz">Quiz / Assessment</option>
                  <option value="live">Live Session</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={360}
                  value={lessonMinutes}
                  onChange={(e) => setLessonMinutes(Number(e.target.value))}
                  placeholder="Minutes"
                  className={`${selectCompactCls} tabular-nums`}
                />
              </div>
              <textarea
                rows={2}
                maxLength={1500}
                value={lessonSummary}
                onChange={(e) => setLessonSummary(e.target.value)}
                placeholder="Lesson explanation & study notes"
                className={inputCls}
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  maxLength={500}
                  value={lessonResourceUrl}
                  onChange={(e) => setLessonResourceUrl(e.target.value)}
                  placeholder="PDF / Video URL (or upload below)"
                  className="flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingFile ? 'Uploading...' : 'Upload PDF / Video'}
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.mp4,.webm,.png,.jpg"
                  />
                </label>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Lesson
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Live Classes */}
      {tab === 'live' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
            Schedule Live or Recorded Class
          </h3>
          <form onSubmit={handleAddLiveClass} className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              maxLength={160}
              value={liveTitle}
              onChange={(e) => setLiveTitle(e.target.value)}
              placeholder="Class title"
              className={inputCls}
            />
            <input
              type="text"
              maxLength={120}
              value={liveSubject}
              onChange={(e) => setLiveSubject(e.target.value)}
              placeholder="Subject name"
              className={inputCls}
            />
            <input
              type="text"
              required
              maxLength={120}
              value={liveTeacher}
              onChange={(e) => setLiveTeacher(e.target.value)}
              placeholder="Teacher name"
              className={inputCls}
            />
            <select
              value={liveAge}
              onChange={(e) => setLiveAge(e.target.value as AgeGroup)}
              className={selectCompactCls}
            >
              {AGE_GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              maxLength={80}
              value={liveTime}
              onChange={(e) => setLiveTime(e.target.value)}
              placeholder="Schedule (e.g. Saturday 11:00 IST)"
              className={inputCls}
            />
            <select
              value={liveStatus}
              onChange={(e) => setLiveStatus(e.target.value as 'scheduled' | 'live' | 'recorded')}
              className={selectCompactCls}
            >
              <option value="scheduled">Scheduled</option>
              <option value="live">Live Now</option>
              <option value="recorded">Recorded</option>
            </select>
            <button
              type="submit"
              disabled={busy}
              className="md:col-span-3 w-fit inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Save Live Class
            </button>
          </form>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
            {liveClasses.map((lc) => (
              <div key={lc.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {lc.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lc.subjectName} · {lc.teacherName} · {lc.scheduledTime} · {lc.status}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteDoc('liveClasses', lc.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users & Subscriptions */}
      {tab === 'users' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
              Users, Roles & Subscription Plans ({usersList.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Age Band</th>
                  <th className="px-4 py-3 font-semibold">Assigned Role</th>
                  <th className="px-4 py-3 font-semibold">Subscription Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {usersList.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {u.displayName}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">{u.email}</div>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {u.ageGroup}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleUpdateUserRole(
                            u.uid,
                            e.target.value as UserRole,
                            u.subscriptionTier
                          )
                        }
                        className="px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-800 dark:text-slate-100"
                      >
                        {(Object.keys(ROLE_META) as UserRole[]).map((r) => (
                          <option key={r} value={r}>
                            {ROLE_META[r].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.subscriptionTier}
                        onChange={(e) =>
                          handleUpdateUserRole(
                            u.uid,
                            u.role,
                            e.target.value as SubscriptionTier
                          )
                        }
                        className="px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md text-slate-800 dark:text-slate-100"
                      >
                        <option value="free_community">Free Community</option>
                        <option value="gurukul_scholar">Gurukul Scholar</option>
                        <option value="homeschool_family_pro">Homeschool Family Pro</option>
                        <option value="institution">Institution</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Certificates */}
      {tab === 'certificates' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <h3 className="text-base font-semibold text-[var(--brand-primary-ink)]">
            Issue & Verify Completion Certificates
          </h3>
          <form onSubmit={handleIssueCertificate} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={certUserId}
              onChange={(e) => setCertUserId(e.target.value)}
              placeholder="Recipient User UID"
              className="px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              required
              maxLength={120}
              value={certRecipient}
              onChange={(e) => setCertRecipient(e.target.value)}
              placeholder="Student full name"
              className={inputCls}
            />
            <input
              type="text"
              required
              maxLength={160}
              value={certCourse}
              onChange={(e) => setCertCourse(e.target.value)}
              placeholder="Course or competition title"
              className={inputCls}
            />
            <input
              type="text"
              required
              maxLength={100}
              value={certCategory}
              onChange={(e) => setCertCategory(e.target.value)}
              placeholder="Category"
              className={inputCls}
            />
            <button
              type="submit"
              disabled={busy}
              className="md:col-span-4 w-fit inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
            >
              <Award className="w-3.5 h-3.5" />
              Issue Verified Certificate
            </button>
          </form>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
            {certificates.map((cert) => (
              <div key={cert.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {cert.recipientName} — {cert.courseTitle}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    Code: {cert.verificationCode} · Issued: {cert.issueDate} · Status: {cert.status}
                  </div>
                </div>
                {cert.status === 'issued' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await updateDoc(doc(db, 'certificates', cert.id), { status: 'revoked' });
                      notifySuccess(`Revoked certificate ${cert.verificationCode}.`);
                    }}
                    className="text-xs text-red-600 dark:text-red-400 hover:underline"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
