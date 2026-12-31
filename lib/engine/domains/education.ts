import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "courses",
    name: "Course & lesson content",
    patterns: [
      /\b(courses?|classes|lessons?|modules?|curriculum|syllabus|learning materials?|study materials?|lecture notes?)\b/i,
    ],
    detail:
      "Teachers organise courses into lessons or modules with text, files, and video, and students see what to study next in a clear sequence.",
    need: "Find lessons and materials for each course in one place",
    metric: {
      metric: "Course completion rate",
      detail: "Share of enrolled students who complete all lessons and required work in a course.",
    },
  },
  {
    id: "enrollments",
    name: "Enrollment & registration",
    patterns: [
      /\b(enrol(?:l|ment|ments)?|registrations?|admissions?|sign up for (?:a )?course|student registration|class lists?)\b/i,
    ],
    detail:
      "Students can enrol in a course or class, and administrators see class lists and manage places and transfers.",
    need: "Join a course without filling in paper forms",
  },
  {
    id: "assignments",
    name: "Assignments & submissions",
    patterns: [
      /\b(assignments?|homework|submissions?|hand[- ]in|coursework|student work)\b/i,
    ],
    detail:
      "Teachers publish assignments with instructions and due dates, and students submit work online with a clear submission status.",
    need: "Submit work online and know it was received",
    metric: {
      metric: "Assignment submission rate",
      detail: "Share of assignments submitted on time by enrolled students.",
    },
  },
  {
    id: "assessments",
    name: "Quizzes, exams & grading",
    patterns: [
      /\b(quizzes?|exams?|tests?|assessments?|grading|grades?|marks?|scores?)\b/i,
    ],
    detail:
      "Teachers create quizzes or exams, students take them online, and results are recorded in the gradebook with feedback.",
    need: "Take assessments online and see results",
    metric: {
      metric: "Average assessment score",
      detail: "Average score per assessment and the share of students completing it.",
    },
  },
  {
    id: "attendance",
    name: "Attendance tracking",
    patterns: [/\b(attendance|roll call|present|absent|class register)\b/i],
    detail:
      "Teachers mark attendance per class in a few taps, and students and administrators can review attendance records.",
    need: "Track who attended each class",
    metric: {
      metric: "Attendance rate",
      detail: "Share of scheduled class sessions attended by enrolled students.",
    },
  },
  {
    id: "live-classes",
    name: "Live online classes",
    patterns: [
      /\b(live (?:classes|sessions|lessons)|video (?:classes|lessons|lectures)|virtual classroom|zoom|google meet|online classes?)\b/i,
    ],
    detail:
      "Teachers schedule live sessions with a join link, and students see upcoming sessions and join from the course page.",
    need: "Join live classes without chasing links",
  },
  {
    id: "notifications",
    name: "Announcements & reminders",
    patterns: [
      /\b(notifications?|reminders?|announcements?|alerts?|sms|emails? to (?:students|parents))\b/i,
    ],
    detail:
      "Students, teachers, and parents receive announcements and reminders about classes, deadlines, and results by email, SMS, or in-app message.",
    need: "Be reminded about classes and deadlines",
  },
  {
    id: "accounts",
    name: "Student & teacher accounts",
    patterns: [
      /\b(accounts?|log ?in|sign ?in|student portal|teacher portal|profiles?)\b/i,
    ],
    detail:
      "Students, teachers, and administrators sign in with role-based accounts and only see the courses and records that belong to them.",
    need: "Sign in once and see their own courses",
  },
  {
    id: "progress",
    name: "Progress tracking & reports",
    patterns: [
      /\b(progress (?:tracking|reports?)|report cards?|grades? reports?|performance reports?|dashboards?|analytics|student performance)\b/i,
    ],
    detail:
      "Teachers and students see progress per course — lessons completed, assignment scores, and attendance — with report cards or summaries.",
    need: "See how each student is progressing",
    metric: {
      metric: "Progress visibility",
      detail: "Share of students with an up-to-date progress view across lessons, assignments, and attendance.",
    },
  },
  {
    id: "timetable",
    name: "Timetable & scheduling",
    patterns: [/\b(timetable|class schedule|class timings?|schedule classes|calendar)\b/i],
    detail:
      "A shared timetable shows classes, rooms, and teachers, and changes are reflected immediately for everyone.",
    need: "Know when and where each class is",
  },
  {
    id: "fees",
    name: "Fee collection",
    patterns: [/\b(fees?|tuition|school fees|fee payments?|billing)\b/i],
    detail:
      "Students or parents can view fees due and record payments, and administrators see who has paid and who is outstanding.",
    need: "See and settle fees online",
    internal: true,
  },
];

export const educationDomain: DomainDefinition = {
  id: "education",
  label: "Education",
  summary:
    "Schools, colleges, and training providers managing courses, students, teaching, and assessment.",
  signals: [
    { pattern: /\b(school|university|college|classroom|learning management|\blms\b|e-?learning|online courses?|academy|training institute|kindergarten|preschool|nursery|montessori)\b/i, weight: 5.5, label: "education institution" },
    { pattern: /\b(students?|pupils?|learners?)\b/i, weight: 3.5, label: "students" },
    { pattern: /\b(teachers?|tutors?|instructors?|lecturers?|professors?)\b/i, weight: 3, label: "teachers" },
    { pattern: /\b(courses?|lessons?|assignments?|exams?|quizzes?|grades?|attendance|curriculum|timetable)\b/i, weight: 2.5, label: "coursework" },
  ],
  features,
  nfrs: [
    {
      id: "student-privacy",
      title: "Student data protection",
      detail:
        "Student records are accessible only to the student, their guardians where allowed, and the staff who teach or administer them; access checks happen on the server.",
    },
    {
      id: "age-access",
      title: "Age-appropriate access",
      detail:
        "Where younger learners use the system, accounts follow guardian consent rules and show only content and features appropriate to their age.",
    },
    {
      id: "learning-accessibility",
      title: "Accessible learning content",
      detail:
        "Lesson pages, quizzes, and submissions meet WCAG 2.1 AA: keyboard operable, captioned video where used, and readable text on small screens.",
    },
    {
      id: "low-bandwidth",
      title: "Low-bandwidth support",
      detail:
        "Core pages such as lessons, assignments, and results stay usable on slow or metered connections, and uploaded work is not lost when the network drops.",
    },
    {
      id: "term-availability",
      title: "Availability during teaching hours",
      detail:
        "The system stays available during class and exam periods, with a clear maintenance window outside teaching hours.",
    },
  ],
  metrics: [
    {
      id: "completion-rate",
      metric: "Course completion rate",
      detail: "Share of enrolled students who complete all lessons and required work in a course.",
    },
    {
      id: "active-learners",
      metric: "Active learners per week",
      detail: "Students who open course material or submit work during a week.",
    },
    {
      id: "submission-rate",
      metric: "Assignment submission rate",
      detail: "Share of assignments submitted on time by enrolled students.",
    },
    {
      id: "teacher-admin-time",
      metric: "Time saved on grading and admin",
      detail: "Teacher minutes per week spent on marking, attendance, and chasing submissions before and after launch.",
    },
  ],
  constraints: [
    {
      label: "Student data & privacy",
      kind: "compliance",
      missing:
        "Not specified — confirm the student-data rules that apply (for example FERPA, GDPR, or local education rules) and whether guardian consent is required.",
    },
    {
      label: "Devices & connectivity",
      kind: "tech",
      missing:
        "Not specified — confirm what devices students and teachers use and how reliable their internet connection is.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for development, hosting, and training.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the target date, such as a new term or exam period.",
    },
  ],
  defaultAudience: {
    name: "Students and teachers",
    description:
      "Students who learn and submit work, and the teachers who organise courses, assessments, and feedback.",
    needs: [
      "Find lessons and submit work in one place",
      "See deadlines, results, and feedback",
      "Manage courses and assessment with less admin",
    ],
  },
  audienceOptions: [
    { value: "students", label: "Students", hint: "People taking courses and assessments" },
    { value: "teachers", label: "Teachers and tutors", hint: "People creating and marking coursework" },
    { value: "parents", label: "Parents or guardians", hint: "People following a student's progress" },
    { value: "administrators", label: "School administrators", hint: "People managing enrolments and timetables" },
    { value: "corporate", label: "Corporate learners", hint: "Staff completing workplace training" },
  ],
  audienceProfiles: {
    students: {
      name: "Students",
      description: "People taking courses who access lessons, submit assignments, and check results.",
    },
    teachers: {
      name: "Teachers and tutors",
      description: "People creating course material, setting assessments, and giving feedback.",
    },
    parents: {
      name: "Parents or guardians",
      description: "People who follow a student's attendance, progress, and upcoming deadlines.",
    },
    administrators: {
      name: "School administrators",
      description: "People who manage enrolments, class lists, timetables, and reporting.",
    },
    corporate: {
      name: "Corporate learners",
      description: "Employees completing workplace training and compliance courses.",
    },
  },
  answers: {
    features: {
      features: {
        "course-content": {
          title: "Course & lesson content",
          detail: "Teachers organise courses into lessons or modules with text, files, and video that students can follow in sequence.",
          need: "Find lessons and materials for each course in one place",
          metric: { metric: "Course completion rate", detail: "Share of enrolled students who complete all lessons and required work in a course." },
        },
        assignments: {
          title: "Assignments & submissions",
          detail: "Teachers publish assignments with instructions and due dates, and students submit work online with a clear submission status.",
          need: "Submit work online and know it was received",
          metric: { metric: "Assignment submission rate", detail: "Share of assignments submitted on time by enrolled students." },
        },
        quizzes: {
          title: "Quizzes & grading",
          detail: "Teachers create quizzes, students take them online, and results are recorded in the gradebook with feedback.",
          need: "Take assessments online and see results",
        },
        attendance: {
          title: "Attendance tracking",
          detail: "Teachers mark attendance per class in a few taps, and administrators can review attendance records.",
          need: "Track who attended each class",
        },
        "live-classes": {
          title: "Live online classes",
          detail: "Teachers schedule live sessions with a join link, and students see upcoming sessions and join from the course page.",
          need: "Join live classes without chasing links",
        },
        "progress-reports": {
          title: "Progress reports",
          detail: "Teachers, students, and guardians see progress per course, including lessons completed, scores, and attendance.",
          need: "See how each student is progressing",
        },
      },
      assessments: {
        quizzes: {
          title: "Online quizzes",
          detail: "Teachers create multiple-choice and short-answer quizzes that students take online within a time window.",
          need: "Take quizzes online",
          metric: { metric: "Average assessment score", detail: "Average score per assessment and the share of students completing it." },
        },
        assignments: {
          title: "Assignment submissions",
          detail: "Students upload or type assignments, see due dates, and receive feedback and a grade after marking.",
          need: "Submit assignments online",
        },
        exams: {
          title: "Timed exams",
          detail: "Scheduled exams can be taken online with a timer, automatic submission at the end, and results released after marking.",
          need: "Take exams online under timed conditions",
        },
        "auto-grading": {
          title: "Automatic grading for quizzes",
          detail: "Objective quiz questions are graded automatically and results appear immediately for students and teachers.",
          need: "See objective quiz results straight away",
        },
        "manual-grading": {
          title: "Manual grading & feedback",
          detail: "Teachers grade written work, add comments, and return feedback to students in the system.",
          need: "Give feedback on written work",
        },
      },
      communication: {
        announcements: {
          title: "Announcements & reminders",
          detail: "Teachers post announcements to a class, and students see them on the course page and in their notifications.",
          need: "Hear about course updates in one place",
        },
        email: {
          title: "Email notifications",
          detail: "Students and guardians receive email reminders for upcoming deadlines and published results.",
          need: "Get deadlines and results by email",
        },
        sms: {
          title: "SMS notifications",
          detail: "Urgent reminders such as exam times or class cancellations are sent by SMS to subscribed numbers.",
          need: "Get urgent updates by SMS",
        },
        "in-app": {
          title: "In-app notifications",
          detail: "A notification centre shows unread deadlines, feedback, and announcements.",
          need: "See what needs attention when they sign in",
        },
      },
    },
    users: {
      users: {
        students: {
          name: "Students",
          description: "People taking courses who access lessons, submit assignments, and check results.",
          needs: ["Find lessons and submit work", "See deadlines, results, and feedback"],
        },
        teachers: {
          name: "Teachers and tutors",
          description: "People creating course material, setting assessments, and giving feedback.",
          needs: ["Organise courses and lessons", "Set and mark assessments with less admin"],
        },
        parents: {
          name: "Parents or guardians",
          description: "People who follow a student's attendance, progress, and upcoming deadlines.",
          needs: ["See attendance and progress", "Receive important notices"],
        },
        administrators: {
          name: "School administrators",
          description: "People who manage enrolments, class lists, timetables, and reporting.",
          needs: ["Manage enrolments and timetables", "See attendance and performance summaries"],
        },
        corporate: {
          name: "Corporate learners",
          description: "Employees completing workplace training and compliance courses.",
          needs: ["Complete assigned training", "See certificates and completion records"],
        },
      },
    },
    technology: {
      access: {
        web: {
          label: "Student access",
          value: "A browser-based learning platform that works on school laptops and home computers.",
        },
        mobile: {
          label: "Student access",
          value: "A mobile-friendly experience or app for students who mainly use phones.",
        },
        both: {
          label: "Student access",
          value: "Responsive web access for desktop and mobile, with an optional mobile app later.",
        },
        offline: {
          label: "Student access",
          value: "Responsive web access with offline-friendly lesson reading and draft saving for weak connections.",
        },
      },
    },
    nfrs: {
      privacy: {
        "student-data": {
          title: "Student data protection",
          detail: "Student records are accessible only to the student, guardians where allowed, and the staff who teach or administer them.",
        },
        "parental-consent": {
          title: "Guardian consent",
          detail: "Where younger learners use the system, guardian consent is captured and recorded before the account is activated.",
        },
        "age-access": {
          title: "Age-appropriate access",
          detail: "Accounts show only content and features appropriate to the learner's age group.",
        },
        "audit-log": {
          title: "Access and grade audit log",
          detail: "Changes to grades, attendance, and enrolment records are logged with the user and time.",
        },
      },
    },
    ignored: {
      assessments: ["none"],
      communication: ["none"],
      privacy: ["not-sure"],
    },
  },
  problem: () =>
    "Course materials, assignments, and results are spread across paper and separate tools, so students and teachers lose time on admin and progress is hard to track.",
  outcome: () =>
    "Students can access lessons, submit work, and see feedback in one place while teachers manage courses, assessments, and progress with less admin.",
  title: ({ input }) => {
    if (/\bschool\b/i.test(input)) return "School Learning Management System";
    if (/\b(university|college)\b/i.test(input)) return "University Learning Platform";
    if (/\b(corporate|workplace|staff training)\b/i.test(input)) return "Corporate Training Platform";
    return "Online Learning Management System";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} with separate student, teacher, and administrator experiences.`
          : "A responsive web application is proposed for students, teachers, and administrators.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Course content & files",
      value: "Structured lessons with file uploads for documents and video links, stored with size and type checks.",
      source: "assumed",
    },
    {
      label: "Assessments",
      value: "A quiz engine with question banks, timers for exams, and a gradebook shared with students and guardians.",
      source: "assumed",
    },
    {
      label: "Notifications",
      value: "Email and in-app notifications for announcements, deadlines, and published results (SMS optional).",
      source: "assumed",
    },
    {
      label: "Data storage",
      value: "A relational database for courses, enrolments, submissions, grades, and attendance, with encrypted backups.",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: [
      "Which student-data rules apply (for example FERPA or GDPR), and is guardian consent needed?",
    ],
    platform: [
      "What devices do students and teachers mainly use, and how reliable is their internet connection?",
    ],
    integrations: [
      "Does the platform need to connect to a student information system, video conferencing tool, or email/SMS provider?",
    ],
    metrics: [
      "Which measures matter most — course completion, active learners, assignment submission, or teacher time saved?",
    ],
    nonFunctional: [
      "What are the peak load periods (enrolment, exams), and what uptime is required during them?",
    ],
    problem: ["Does the inferred problem statement match the challenge your school or training team faces?"],
    users: ["Who will use the platform — students, teachers, guardians, or administrators?"],
  },
  questions: [
    {
      id: "q-ed-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 94,
      kind: "multi",
      prompt: "Who will use the learning platform?",
      help: "Select every group that needs access. Each group gets a different view and permissions.",
      options: [
        { value: "students", label: "Students", hint: "Access lessons, submit work, see results" },
        { value: "teachers", label: "Teachers and tutors", hint: "Create courses, set and mark assessments" },
        { value: "parents", label: "Parents or guardians", hint: "Follow attendance, progress, and notices" },
        { value: "administrators", label: "School administrators", hint: "Manage enrolments, timetables, and reports" },
        { value: "corporate", label: "Corporate learners", hint: "Staff completing workplace training" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-ed-features",
      field: "features",
      dimension: "functional",
      order: 30,
      priority: 92,
      kind: "multi",
      prompt: "Which teaching and learning features belong in the first release?",
      help: "Select all that apply. Only selected features become requirements.",
      options: [
        { value: "course-content", label: "Course content & lessons", hint: "Organised material students can follow" },
        { value: "assignments", label: "Assignments & submissions", hint: "Publish work and collect it online" },
        { value: "quizzes", label: "Quizzes & grading", hint: "Online assessments with a gradebook" },
        { value: "attendance", label: "Attendance tracking", hint: "Mark and review attendance per class" },
        { value: "live-classes", label: "Live online classes", hint: "Schedule sessions with a join link" },
        { value: "progress-reports", label: "Progress reports", hint: "See progress across lessons, scores, and attendance" },
      ],
      allowOther: true,
      otherLabel: "Another feature",
      when: (ctx) => ctx.analysis.features.length < 2,
    },
    {
      id: "q-ed-assessments",
      field: "assessments",
      dimension: "functional",
      order: 31,
      priority: 88,
      kind: "multi",
      prompt: "How should student progress be assessed?",
      help: "Select the assessment methods needed, or choose 'No assessments yet'.",
      options: [
        { value: "quizzes", label: "Online quizzes", hint: "Short checks with automatic results" },
        { value: "assignments", label: "Assignment submissions", hint: "Uploaded or typed work with feedback" },
        { value: "exams", label: "Timed exams", hint: "Scheduled online exams with a timer" },
        { value: "auto-grading", label: "Automatic grading for quizzes", hint: "Objective questions marked instantly" },
        { value: "manual-grading", label: "Manual grading & feedback", hint: "Teacher marks and comments on work" },
        { value: "none", label: "No assessments yet", hint: "Leave assessment out of the first release" },
      ],
      allowOther: true,
      otherLabel: "Another method",
      when: (ctx) => !ctx.featureIds.has("assessments"),
    },
    {
      id: "q-ed-access",
      field: "access",
      dimension: "platform",
      order: 40,
      priority: 86,
      kind: "single",
      prompt: "How should students and teachers access the platform?",
      help: "This shapes the interface, testing plan, and offline handling.",
      options: [
        { value: "web", label: "Web browser", hint: "Works on school and home computers" },
        { value: "mobile", label: "Mobile app", hint: "For students who mainly use phones" },
        { value: "both", label: "Web and mobile", hint: "Responsive web plus an optional app later" },
        { value: "offline", label: "Web with offline-friendly lessons", hint: "Tolerates weak or intermittent connections" },
      ],
      allowOther: true,
      otherLabel: "Something else",
    },
    {
      id: "q-ed-communication",
      field: "communication",
      dimension: "functional",
      order: 32,
      priority: 80,
      kind: "multi",
      prompt: "How should students and guardians receive updates?",
      help: "Select all that apply, or choose 'No notifications yet'.",
      options: [
        { value: "announcements", label: "Class announcements", hint: "Posted on the course page" },
        { value: "email", label: "Email notifications", hint: "Deadlines and published results" },
        { value: "sms", label: "SMS notifications", hint: "Urgent reminders and cancellations" },
        { value: "in-app", label: "In-app notification centre", hint: "Unread items when they sign in" },
        { value: "none", label: "No notifications yet", hint: "Leave notifications out of scope" },
      ],
      allowOther: true,
      otherLabel: "Another channel",
      when: (ctx) => !ctx.featureIds.has("notifications"),
    },
    {
      id: "q-ed-privacy",
      field: "privacy",
      dimension: "nonFunctional",
      order: 50,
      priority: 84,
      kind: "multi",
      prompt: "Which student privacy and safeguarding needs apply?",
      help: "These become non-functional requirements. Choose 'Not sure' if they still need confirming.",
      options: [
        { value: "student-data", label: "Protect student records", hint: "Only the right people can see each record" },
        { value: "parental-consent", label: "Guardian consent", hint: "Required before younger learners get accounts" },
        { value: "age-access", label: "Age-appropriate access", hint: "Content and features suited to the learner's age" },
        { value: "audit-log", label: "Audit log for grades and attendance", hint: "Record who changed what and when" },
        { value: "not-sure", label: "Not sure yet", hint: "Apply a sensible baseline" },
      ],
      allowOther: true,
      otherLabel: "Another need",
    },
    {
      id: "q-ed-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 78,
      kind: "multi",
      prompt: "Does the platform need to connect to existing tools?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [
        { value: "student-system", label: "Student information system", hint: "Enrolment and student records" },
        { value: "video", label: "Video conferencing", hint: "Zoom, Google Meet, or similar for live classes" },
        { value: "email-sms", label: "Email and SMS delivery", hint: "Reminders and announcements" },
        { value: "content", label: "Content storage", hint: "Cloud storage for lesson files and videos" },
        { value: "none", label: "None — standalone", hint: "No external connections in the first release" },
      ],
      allowOther: true,
      otherLabel: "Another system",
    },
    {
      id: "q-ed-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 74,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Budget, term start date, devices available, or regulatory requirements. One line is enough.",
      placeholder: "e.g. Ready for the new term in 3 months, students mainly use shared tablets, budget around $15k",
      maxLength: 600,
    },
    {
      id: "q-ed-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the learning platform solve?",
      help: "One or two sentences about how teaching and admin work today and where it breaks down.",
      placeholder: "e.g. Assignments get lost in email, attendance is on paper, and parents call the office for updates.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
  extractEntities: () => ({}),
};
