/**
 * Phase 0 Payload-First Security Test Suite for Bharat Gurukul 360.
 * Validates the "Dirty Dozen" adversarial payloads against Firestore rules invariants.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  actor: { uid: string; email: string; emailVerified: boolean; role: string };
  payload: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unverified Admin Email Spoof',
    collectionPath: 'categories/cat-spoof',
    operation: 'create',
    actor: { uid: 'attacker-1', email: 'karikarishna67@gmail.com', emailVerified: false, role: 'student' },
    payload: { name: 'Hacked Category', slug: 'hacked', subtitle: '', description: '', iconKey: 'book', orderIndex: 1, isPublished: true, createdBy: 'attacker-1' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Self-Assigned Super Admin on Registration',
    collectionPath: 'users/attacker-2',
    operation: 'create',
    actor: { uid: 'attacker-2', email: 'user@example.com', emailVerified: true, role: 'student' },
    payload: { uid: 'attacker-2', displayName: 'Attacker', email: 'user@example.com', role: 'super_admin', ageGroup: '15-18', preferredLanguage: 'English', parentalControlMode: 'guided_explorer', subscriptionTier: 'free_community' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Role Escalation Update',
    collectionPath: 'users/student-1',
    operation: 'update',
    actor: { uid: 'student-1', email: 'student@example.com', emailVerified: true, role: 'student' },
    payload: { role: 'school_admin' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection (Ghost Field)',
    collectionPath: 'businessProjects/proj-1',
    operation: 'create',
    actor: { uid: 'student-1', email: 'student@example.com', emailVerified: true, role: 'student' },
    payload: { ownerId: 'student-1', ventureName: 'EcoPen', category: 'Eco', problemSolved: 'Plastic waste', targetCustomers: 'Schools', budgetInr: 1000, revenueInr: 0, stage: 'idea', mentorFeedback: '', isFeatured: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'PII Cross-User Scrape',
    collectionPath: 'users/victim-uid',
    operation: 'get',
    actor: { uid: 'student-1', email: 'student@example.com', emailVerified: true, role: 'student' },
    payload: {},
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning with Invalid Characters',
    collectionPath: 'homeschoolPlans/$$bad_id_poisoning$$',
    operation: 'create',
    actor: { uid: 'parent-1', email: 'parent@example.com', emailVerified: true, role: 'parent' },
    payload: { ownerId: 'parent-1', childName: 'Aarav', ageGroup: '6-8', gradeLabel: 'Grade 2', focusAreas: ['Math'], dailyHours: 3, weeklyScheduleText: 'Mon-Fri', portfolioCount: 0, status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Timestamp Forgery',
    collectionPath: 'sportsLogs/log-1',
    operation: 'create',
    actor: { uid: 'student-1', email: 'student@example.com', emailVerified: true, role: 'student' },
    payload: { userId: 'student-1', sportName: 'Archery', sessionMinutes: 45, drillFocus: 'Stance', fitnessMetric: '90% focus', coachFeedback: '', loggedDate: '2020-01-01', createdAt: '2020-01-01T00:00:00Z', updatedAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Ownership Spoofing',
    collectionPath: 'businessProjects/proj-2',
    operation: 'create',
    actor: { uid: 'student-1', email: 'student@example.com', emailVerified: true, role: 'student' },
    payload: { ownerId: 'victim-uid', ventureName: 'Spoofed Venture', category: 'Tech', problemSolved: 'None', targetCustomers: 'All', budgetInr: 500, revenueInr: 0, stage: 'idea', mentorFeedback: '' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable Field Tampering',
    collectionPath: 'enrollments/enr-1',
    operation: 'update',
    actor: { uid: 'student-1', email: 'student@example.com', emailVerified: true, role: 'student' },
    payload: { courseId: 'another-course-id' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Student Feedback Forgery',
    collectionPath: 'enrollments/enr-1',
    operation: 'update',
    actor: { uid: 'student-1', email: 'student@example.com', emailVerified: true, role: 'student' },
    payload: { teacherFeedback: 'Outstanding genius - 100% pass' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unbounded Array Size DoS',
    collectionPath: 'homeschoolPlans/plan-dos',
    operation: 'create',
    actor: { uid: 'parent-1', email: 'parent@example.com', emailVerified: true, role: 'parent' },
    payload: { ownerId: 'parent-1', childName: 'Aarav', ageGroup: '6-8', gradeLabel: 'Grade 2', focusAreas: Array.from({ length: 25 }, (_, i) => `Topic-${i}`), dailyHours: 3, weeklyScheduleText: 'Mon-Fri', portfolioCount: 0, status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Certificate Self-Issuance',
    collectionPath: 'certificates/cert-fake',
    operation: 'create',
    actor: { uid: 'student-1', email: 'student@example.com', emailVerified: true, role: 'student' },
    payload: { userId: 'student-1', recipientName: 'Student One', courseTitle: 'Vedic Math', categoryName: 'Academic', issuedBy: 'Self', issueDate: '2026-11-26', verificationCode: 'FAKE-001', status: 'issued' },
    expectedResult: 'PERMISSION_DENIED',
  },
];
