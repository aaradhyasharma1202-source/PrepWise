/*
  PrepWise - Mock Data
  Realistic academic content for a college CS student.
  All dates are relative to "today" so the app always feels current.
*/

// Helper: get a date N days from now
function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

// Helper: format date as "Sep 18"
export function formatDateShort(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Helper: format date as "18 September"
export function formatDateLong(date) {
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long' });
}

// Helper: days remaining from today
export function daysUntil(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
}

// Helper: get greeting based on time of day
export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

// ----- User -----
export const user = {
  name: 'Arsh',
};

// ----- Subjects -----
export const subjects = [
  {
    id: 'dbms',
    name: 'DBMS',
    fullName: 'Database Management Systems',
    code: 'CS301',
    examDate: daysFromNow(6),
    difficulty: 'Hard',
    topics: [
      { id: 't1', name: 'ER Model', status: 'completed' },
      { id: 't2', name: 'Relational Algebra', status: 'completed' },
      { id: 't3', name: 'Normalization', status: 'in-progress' },
      { id: 't4', name: 'SQL', status: 'in-progress' },
      { id: 't5', name: 'Transactions', status: 'not-started' },
      { id: 't6', name: 'Concurrency Control', status: 'not-started' },
      { id: 't7', name: 'Indexing', status: 'not-started' },
      { id: 't8', name: 'Query Processing', status: 'completed' },
    ],
  },
  {
    id: 'java',
    name: 'Java',
    fullName: 'Object Oriented Programming',
    code: 'CS302',
    examDate: daysFromNow(9),
    difficulty: 'Medium',
    topics: [
      { id: 't9', name: 'Classes & Objects', status: 'completed' },
      { id: 't10', name: 'Inheritance', status: 'completed' },
      { id: 't11', name: 'Polymorphism', status: 'completed' },
      { id: 't12', name: 'Collections', status: 'in-progress' },
      { id: 't13', name: 'Exception Handling', status: 'not-started' },
      { id: 't14', name: 'Multithreading', status: 'not-started' },
    ],
  },
  {
    id: 'dsa',
    name: 'DSA',
    fullName: 'Data Structures & Algorithms',
    code: 'CS303',
    examDate: daysFromNow(13),
    difficulty: 'Hard',
    topics: [
      { id: 't15', name: 'Arrays & Strings', status: 'completed' },
      { id: 't16', name: 'Linked Lists', status: 'completed' },
      { id: 't17', name: 'Stacks & Queues', status: 'completed' },
      { id: 't18', name: 'Trees', status: 'in-progress' },
      { id: 't19', name: 'Graphs', status: 'not-started' },
      { id: 't20', name: 'Sorting Algorithms', status: 'completed' },
      { id: 't21', name: 'Dynamic Programming', status: 'not-started' },
      { id: 't22', name: 'Greedy Algorithms', status: 'not-started' },
    ],
  },
  {
    id: 'os',
    name: 'OS',
    fullName: 'Operating Systems',
    code: 'CS304',
    examDate: daysFromNow(16),
    difficulty: 'Medium',
    topics: [
      { id: 't23', name: 'Process Management', status: 'completed' },
      { id: 't24', name: 'CPU Scheduling', status: 'completed' },
      { id: 't25', name: 'Deadlocks', status: 'in-progress' },
      { id: 't26', name: 'Memory Management', status: 'not-started' },
      { id: 't27', name: 'Virtual Memory', status: 'not-started' },
      { id: 't28', name: 'File Systems', status: 'not-started' },
    ],
  },
  {
    id: 'cn',
    name: 'CN',
    fullName: 'Computer Networks',
    code: 'CS305',
    examDate: daysFromNow(20),
    difficulty: 'Easy',
    topics: [
      { id: 't29', name: 'OSI Model', status: 'completed' },
      { id: 't30', name: 'TCP/IP', status: 'completed' },
      { id: 't31', name: 'Routing', status: 'in-progress' },
      { id: 't32', name: 'Transport Layer', status: 'not-started' },
      { id: 't33', name: 'Application Layer', status: 'not-started' },
    ],
  },
  {
    id: 'math',
    name: 'Mathematics',
    fullName: 'Engineering Mathematics III',
    code: 'MA301',
    examDate: daysFromNow(23),
    difficulty: 'Hard',
    topics: [
      { id: 't34', name: 'Laplace Transform', status: 'completed' },
      { id: 't35', name: 'Fourier Series', status: 'in-progress' },
      { id: 't36', name: 'Z-Transform', status: 'not-started' },
      { id: 't37', name: 'Probability', status: 'not-started' },
      { id: 't38', name: 'Linear Algebra', status: 'completed' },
    ],
  },
];

// ----- Study Sessions -----

function todayAt(hours, minutes) {
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function dateAt(daysOffset, hours, minutes) {
  const d = daysFromNow(daysOffset);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

export const studySessions = [
  // Today
  {
    id: 's1',
    subjectId: 'dbms',
    subject: 'DBMS',
    topic: 'Normalization',
    date: todayAt(10, 0),
    duration: 60,
    priority: 'High',
    notes: 'Revise 2NF and 3NF',
    completed: false,
  },
  {
    id: 's2',
    subjectId: 'java',
    subject: 'Java',
    topic: 'Collections',
    date: todayAt(14, 0),
    duration: 90,
    priority: 'Normal',
    notes: 'ArrayList, HashMap, iterators',
    completed: false,
  },
  {
    id: 's3',
    subjectId: 'dsa',
    subject: 'DSA',
    topic: 'Trees',
    date: todayAt(18, 0),
    duration: 60,
    priority: 'Normal',
    notes: 'BST operations and traversals',
    completed: false,
  },
  // Tomorrow
  {
    id: 's4',
    subjectId: 'dbms',
    subject: 'DBMS',
    topic: 'SQL',
    date: dateAt(1, 10, 0),
    duration: 90,
    priority: 'High',
    notes: 'Joins and subqueries',
    completed: false,
  },
  {
    id: 's5',
    subjectId: 'os',
    subject: 'OS',
    topic: 'Deadlocks',
    date: dateAt(1, 14, 0),
    duration: 60,
    priority: 'Normal',
    notes: "Banker's algorithm",
    completed: false,
  },
  // Day after tomorrow
  {
    id: 's6',
    subjectId: 'dsa',
    subject: 'DSA',
    topic: 'Graphs',
    date: dateAt(2, 9, 0),
    duration: 120,
    priority: 'Normal',
    notes: 'BFS and DFS',
    completed: false,
  },
  {
    id: 's7',
    subjectId: 'cn',
    subject: 'CN',
    topic: 'Routing',
    date: dateAt(2, 15, 0),
    duration: 60,
    priority: 'Low',
    notes: 'Distance vector vs link state',
    completed: false,
  },
  // Day 3
  {
    id: 's8',
    subjectId: 'dbms',
    subject: 'DBMS',
    topic: 'Transactions',
    date: dateAt(3, 10, 0),
    duration: 60,
    priority: 'High',
    notes: 'ACID properties and serializability',
    completed: false,
  },
  {
    id: 's9',
    subjectId: 'java',
    subject: 'Java',
    topic: 'Exception Handling',
    date: dateAt(3, 14, 0),
    duration: 60,
    priority: 'Normal',
    notes: 'Try-catch, custom exceptions',
    completed: false,
  },
  // Day 4
  {
    id: 's10',
    subjectId: 'math',
    subject: 'Mathematics',
    topic: 'Fourier Series',
    date: dateAt(4, 11, 0),
    duration: 90,
    priority: 'Normal',
    notes: 'Half-range expansions',
    completed: false,
  },
  {
    id: 's11',
    subjectId: 'os',
    subject: 'OS',
    topic: 'Memory Management',
    date: dateAt(4, 16, 0),
    duration: 60,
    priority: 'Normal',
    notes: 'Paging and segmentation',
    completed: false,
  },
  // Day 5
  {
    id: 's12',
    subjectId: 'dbms',
    subject: 'DBMS',
    topic: 'Concurrency Control',
    date: dateAt(5, 10, 0),
    duration: 90,
    priority: 'High',
    notes: '2PL and timestamp ordering',
    completed: false,
  },
  // Day 6
  {
    id: 's13',
    subjectId: 'dsa',
    subject: 'DSA',
    topic: 'Dynamic Programming',
    date: dateAt(6, 9, 0),
    duration: 120,
    priority: 'High',
    notes: 'Knapsack, LCS, LIS',
    completed: false,
  },
];

// ----- Progress Stats -----
export const weeklyStats = {
  hoursStudied: 12.5,
  sessionsCompleted: 18,
  topicsCompleted: 15,
  totalTopics: 38,
};

// Hours studied per day this week (Mon–Sun)
export const weeklyHours = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 3.0 },
  { day: 'Wed', hours: 1.5 },
  { day: 'Thu', hours: 2.0 },
  { day: 'Fri', hours: 3.5 },
  { day: 'Sat', hours: 0 },
  { day: 'Sun', hours: 0 },
];

// ----- Utility: compute subject progress -----
export function getSubjectProgress(subject) {
  const total = subject.topics.length;
  if (total === 0) return 0;
  const completed = subject.topics.filter((t) => t.status === 'completed').length;
  const inProgress = subject.topics.filter((t) => t.status === 'in-progress').length;
  return Math.round(((completed + inProgress * 0.5) / total) * 100);
}

// ----- Utility: overall progress -----
export function getOverallProgress() {
  let totalTopics = 0;
  let score = 0;
  subjects.forEach((s) => {
    s.topics.forEach((t) => {
      totalTopics++;
      if (t.status === 'completed') score += 1;
      else if (t.status === 'in-progress') score += 0.5;
    });
  });
  if (totalTopics === 0) return 0;
  return Math.round((score / totalTopics) * 100);
}

// ----- Utility: format time -----
export function formatTime(date) {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// ----- Utility: check if same day -----
export function isSameDay(d1, d2) {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

// ----- Utility: get sessions for a day -----
export function getSessionsForDay(date) {
  return studySessions
    .filter((s) => isSameDay(new Date(s.date), date))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

// ----- Utility: get today's sessions -----
export function getTodaySessions() {
  return getSessionsForDay(new Date());
}

// ----- Utility: nearest exam -----
export function getNearestExam() {
  const sorted = [...subjects].sort(
    (a, b) => new Date(a.examDate) - new Date(b.examDate)
  );
  return sorted[0] || null;
}
