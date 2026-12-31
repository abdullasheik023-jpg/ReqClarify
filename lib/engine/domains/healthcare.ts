import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "patient-records",
    name: "Patient records",
    patterns: [
      /\b(ehr|emr|electronic health records?|medical records?|patient records?|patient history|medical history|patient files?)\b/i,
    ],
    detail:
      "Each patient has one record holding contact details, medical history, visits, and clinical notes, with every change attributed to the staff member who made it.",
    need: "See a patient's full history in one place",
    metric: {
      metric: "Time to retrieve a patient record",
      detail: "Time for a clinician to open a complete, up-to-date patient record during a consultation.",
    },
  },
  {
    id: "appointments",
    name: "Appointment scheduling",
    patterns: [
      /\b(appointments?|schedul(?:e|es|ed|ing) (?:visits?|consultations?|patients?)|book(?:ing)? (?:a )?(?:visit|consultation|appointment)|reschedul(?:e|ing)|time slots?)\b/i,
    ],
    detail:
      "Patients can request, confirm, reschedule, or cancel appointments, and clinic staff see the day's schedule in one view with no double-booking.",
    need: "Book or change a visit without waiting on the phone",
    metric: {
      metric: "Missed appointments",
      detail: "Share of scheduled visits that are missed, measured before and after reminders go live.",
    },
  },
  {
    id: "prescriptions",
    name: "Prescriptions & medication",
    patterns: [
      /\b(prescription|prescriptions|medication|medicines?|pharmacy|refill|dosage)\b/i,
    ],
    detail:
      "Clinicians issue and review prescriptions against the patient record, and repeat prescriptions are tracked so medication is not missed.",
    need: "Manage prescriptions safely in one place",
    metric: {
      metric: "Prescription errors caught before dispensing",
      detail: "Number of dosage, allergy, or duplicate-therapy issues flagged before medication is issued.",
    },
  },
  {
    id: "telemedicine",
    name: "Video consultations",
    patterns: [
      /\b(telemedicine|telehealth|video consult\w*|online consultation|remote consultation|virtual visits?)\b/i,
    ],
    detail:
      "Patients can join a scheduled video consultation from a phone or browser, and the consultation is linked to the patient record.",
    need: "Consult a clinician remotely without travelling",
  },
  {
    id: "vitals-monitoring",
    name: "Vitals monitoring",
    patterns: [
      /\b(vital signs?|blood pressure|heart rate|glucose|blood sugar|temperature readings?|monitor(?:ing)? (?:patients?|vitals?|health))\b/i,
    ],
    detail:
      "Patient vitals are recorded with a timestamp, shown against previous readings, and flagged when they fall outside the configured range.",
    need: "Track vitals over time and spot concerning changes",
    metric: {
      metric: "Vitals recorded on time",
      detail: "Share of required vitals readings captured within the scheduled window.",
    },
  },
  {
    id: "lab-results",
    name: "Lab results & diagnostics",
    patterns: [
      /\b(lab(?:oratory)? (?:tests?|results?)|test results?|diagnostic (?:reports?|results?)|x-ray|radiology|imaging)\b/i,
    ],
    detail:
      "Lab and diagnostic results are attached to the patient record, visible to the care team, and released to patients only after clinician review.",
    need: "See test results alongside the patient record",
  },
  {
    id: "reminders",
    name: "Reminders & notifications",
    patterns: [
      /\b(remind(?:er|ers)|notifications?|sms reminders?|appointment reminders?|follow[- ]?ups?|alerts?)\b/i,
    ],
    detail:
      "Patients receive confirmations and reminders by SMS, email, or in-app message, and staff are alerted to overdue follow-ups.",
    need: "Be reminded about visits, medication, and follow-ups",
    metric: {
      metric: "Follow-up adherence",
      detail: "Share of patients who attend or complete the follow-up after a reminder.",
    },
  },
  {
    id: "patient-portal",
    name: "Patient portal & accounts",
    patterns: [
      /\b(patient portal|patient login|patient app|sign ?in|sign ?up|log ?in|accounts?|portal)\b/i,
    ],
    detail:
      "Patients sign in to a portal to view their own records, appointments, and results; staff sign in to a separate workspace with role-based permissions.",
    need: "See their own appointments and records online",
  },
  {
    id: "clinic-admin",
    name: "Clinic administration",
    patterns: [
      /\b(admin(?:istration)?|clinic management|staff scheduling|staff rosters?|inventory|stock|rooms?|beds?)\b/i,
    ],
    detail:
      "Staff can manage schedules, rooms, stock, and day-to-day records from a protected back office with a record of changes.",
    need: "Run day-to-day clinic operations without paper lists",
    internal: true,
  },
  {
    id: "reporting",
    name: "Clinical reporting",
    patterns: [
      /\b(reports?|reporting|analytics|dashboards?|statistics|clinical insights?)\b/i,
    ],
    detail:
      "A reporting view summarises visit volumes, waiting times, and follow-up completion, with filters and exportable results.",
    need: "See clinic activity and bottlenecks at a glance",
    internal: true,
  },
  {
    id: "billing-insurance",
    name: "Billing & insurance",
    patterns: [/\b(medical billing|patient billing|insurance claims?|health insurance|invoices?)\b/i],
    detail:
      "Invoices are generated from completed visits, and insurance claims can be recorded and tracked through their status.",
    need: "Handle billing and claims without re-keying details",
    internal: true,
  },
];

export const healthcareDomain: DomainDefinition = {
  id: "healthcare",
  label: "Healthcare",
  summary: "Clinical and patient-facing systems such as clinics, hospitals, telemedicine, and care records.",
  signals: [
    { pattern: /\bhealthcare\b|\bhealth care\b/i, weight: 6, label: "healthcare" },
    { pattern: /\b(clinic|hospital|medical centre|medical center|nursing home|polyclinic)\b/i, weight: 5, label: "clinic or hospital" },
    { pattern: /\b(patients?)\b/i, weight: 3.5, label: "patients" },
    { pattern: /\b(doctors?|nurses?|physicians?|clinicians?|surgeons?|dentists?|therapists?)\b/i, weight: 3, label: "clinicians" },
    { pattern: /\b(telemedicine|telehealth|e-?health|digital health)\b/i, weight: 4, label: "telehealth" },
    { pattern: /\b(prescriptions?|medical records?|ehr|emr|diagnos(?:is|es)|vital signs?|pharmacy)\b/i, weight: 2.5, label: "medical records" },
  ],
  features,
  nfrs: [
    {
      id: "confidentiality",
      title: "Patient data confidentiality",
      detail:
        "Patient data is encrypted in transit and at rest, access is checked on the server for every request, and only the minimum data needed for care is shown.",
    },
    {
      id: "role-access",
      title: "Role-based access control",
      detail:
        "Doctors, nurses, reception, and administrators each see only the records and actions their role permits, and access can be revoked immediately.",
    },
    {
      id: "audit-trail",
      title: "Audit trail",
      detail:
        "Every view, edit, and export of a patient record is logged with the user, time, and record identifier so the log can be reviewed.",
    },
    {
      id: "availability",
      title: "Availability during clinic hours",
      detail:
        "The system stays available through clinic opening hours, with a clear degraded mode and automatic recovery if a service fails.",
    },
    {
      id: "accessibility",
      title: "Accessible patient experience",
      detail:
        "Patient-facing screens meet WCAG 2.1 AA, work on low-end phones, and avoid medical jargon where plain language works.",
    },
  ],
  metrics: [
    {
      id: "waiting-time",
      metric: "Reduced patient waiting time",
      detail: "Average time from arrival to being seen, compared with the current process.",
    },
    {
      id: "record-retrieval",
      metric: "Time to retrieve a patient record",
      detail: "Time for a clinician to open a complete, up-to-date patient record during a consultation.",
    },
    {
      id: "follow-up-adherence",
      metric: "Follow-up and medication adherence",
      detail: "Share of patients who attend follow-ups and collect or take medication as prescribed.",
    },
    {
      id: "admin-time",
      metric: "Administrative time per patient",
      detail: "Staff minutes spent on registration, notes, and reminders per patient visit.",
    },
  ],
  constraints: [
    {
      label: "Compliance",
      kind: "compliance",
      missing:
        "Not specified — confirm the applicable health-data rules (for example HIPAA, GDPR, or local health regulations) and audit requirements.",
    },
    {
      label: "Devices & connectivity",
      kind: "tech",
      missing:
        "Not specified — confirm the clinic workstations, tablets, and network reliability the system must work with.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for development, hosting, and training.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the target rollout date and any pilot phase.",
    },
  ],
  defaultAudience: {
    name: "Patients and clinic staff",
    description:
      "Patients who receive care and the doctors, nurses, and reception staff who manage records and appointments.",
    needs: [
      "Book and change visits without waiting on the phone",
      "See appointments and records in one place",
      "Get reminders for visits and follow-ups",
    ],
  },
  audienceOptions: [
    { value: "patients", label: "Patients", hint: "People receiving care" },
    { value: "clinical-staff", label: "Doctors and nurses", hint: "Clinicians who record and review care" },
    { value: "reception", label: "Reception and front desk", hint: "Staff who book and register patients" },
    { value: "administrators", label: "Clinic administrators", hint: "People managing schedules, staff, and reports" },
    { value: "caregivers", label: "Patients' families or caregivers", hint: "People who help manage a patient's care" },
  ],
  audienceProfiles: {
    patients: {
      name: "Patients",
      description: "People receiving care who book visits, share information, and receive reminders.",
    },
    "clinical-staff": {
      name: "Doctors and nurses",
      description: "Clinicians who review records, record notes, and manage care.",
    },
    reception: {
      name: "Reception and front desk staff",
      description: "Staff who register patients and manage the appointment schedule.",
    },
    administrators: {
      name: "Clinic administrators",
      description: "People who manage schedules, users, and reporting.",
    },
  },
  answers: {
    features: {
      records: {
        demographics: {
          title: "Patient registration",
          detail: "Reception can register a patient with validated contact and identity details, and find existing records without duplicates.",
          need: "Register patients once without duplicate files",
        },
        "medical-history": {
          title: "Medical history",
          detail: "Clinicians record allergies, conditions, and past visits in a structured record that is quick to review.",
          need: "Review medical history at a glance",
        },
        prescriptions: {
          title: "Prescription management",
          detail: "Prescriptions are issued and reviewed against the patient record, with dosage and allergy checks.",
          need: "Issue safe, traceable prescriptions",
          metric: { metric: "Prescription errors caught before dispensing", detail: "Dosage, allergy, or duplicate-therapy issues flagged before medication is issued." },
        },
        labs: {
          title: "Lab results management",
          detail: "Lab and diagnostic results are attached to the patient record and released after clinician review.",
          need: "See test results alongside the patient record",
        },
        vitals: {
          title: "Vitals recording",
          detail: "Vitals are recorded with a timestamp and shown against previous readings with out-of-range flags.",
          need: "Track vitals over time",
          metric: { metric: "Vitals recorded on time", detail: "Share of required vitals readings captured within the scheduled window." },
        },
        notes: {
          title: "Consultation notes",
          detail: "Clinicians write structured consultation notes that stay linked to the visit and are visible to the care team.",
          need: "Record consultation notes quickly",
        },
      },
      appointments: {
        "online-booking": {
          title: "Online appointment requesting",
          detail: "Patients request or confirm an appointment online, and reception sees and approves requests in one queue.",
          need: "Request a visit without waiting on the phone",
          metric: { metric: "Missed appointments", detail: "Share of scheduled visits that are missed, measured before and after reminders go live." },
        },
        "staff-schedule": {
          title: "Staff schedule management",
          detail: "Staff see the day's schedule per clinician and room, with double-booking prevented.",
          need: "See the day's schedule in one view",
        },
        "reschedule-cancel": {
          title: "Rescheduling and cancellation",
          detail: "Patients and staff can reschedule or cancel an appointment, and the freed slot becomes available immediately.",
          need: "Change an appointment without a phone call",
        },
      },
      "clinic-admin": {
        products: {
          title: "Clinic administration",
          detail: "Staff manage rooms, schedules, and day-to-day records from a protected back office.",
          need: "Run day-to-day operations without paper lists",
        },
      },
    },
    nfrs: {
      compliance: {
        hipaa: {
          title: "HIPAA compliance",
          detail: "Access control, audit logging, encryption, and breach-notification procedures are designed to meet HIPAA requirements.",
        },
        gdpr: {
          title: "GDPR compliance",
          detail: "Patient data is processed under a lawful basis, with consent tracking, data minimisation, and deletion requests supported.",
        },
        "local-rules": {
          title: "Local health-data rules",
          detail: "The system must meet the applicable national or regional health-data regulations; confirm the specific obligations before launch.",
        },
        "audit-log": {
          title: "Audit logging",
          detail: "Every view, edit, and export of a patient record is logged with user, time, and record identifier.",
        },
        "role-access": {
          title: "Role-based access",
          detail: "Access to records and actions is limited by staff role and checked on the server for every request.",
        },
      },
      privacy: {
        "data-minimisation": {
          title: "Data minimisation",
          detail: "Only the patient data needed for care and administration is collected, and it is retained only as long as required.",
        },
        consent: {
          title: "Consent tracking",
          detail: "Patient consent for communications and data sharing is recorded and respected by every workflow.",
        },
        encryption: {
          title: "Encryption",
          detail: "Patient data is encrypted in transit and at rest, with keys managed outside the application code.",
        },
      },
    },
    users: {
      users: {
        patients: {
          name: "Patients",
          description: "People receiving care who book visits, share information, and receive reminders.",
          needs: ["Book and change visits online", "See appointments and results in one place"],
        },
        doctors: {
          name: "Doctors",
          description: "Clinicians who review records, record notes, and issue prescriptions.",
          needs: ["Review a patient's history quickly", "Record notes during or after a consultation"],
        },
        nurses: {
          name: "Nurses",
          description: "Clinical staff who record vitals, prepare patients, and follow up on care tasks.",
          needs: ["Record vitals and care tasks", "See which patients need attention next"],
        },
        reception: {
          name: "Reception and front desk staff",
          description: "Staff who register patients and manage the appointment schedule.",
          needs: ["Register patients quickly", "Manage the day's schedule without double-booking"],
        },
        administrators: {
          name: "Clinic administrators",
          description: "People who manage users, schedules, and reporting.",
          needs: ["Manage staff access", "See clinic activity and bottlenecks"],
        },
        caregivers: {
          name: "Patients' families or caregivers",
          description: "People who help manage care for a patient with their consent.",
          needs: ["See upcoming appointments and instructions", "Receive reminders on the patient's behalf"],
        },
      },
      "clinic-users": {
        patients: {
          name: "Patients",
          description: "People receiving care who book visits, share information, and receive reminders.",
        },
        "clinical-staff": {
          name: "Doctors and nurses",
          description: "Clinicians who review records, record notes, and manage care.",
        },
        reception: {
          name: "Reception and front desk staff",
          description: "Staff who register patients and manage the appointment schedule.",
        },
        administrators: {
          name: "Clinic administrators",
          description: "People who manage users, schedules, and reporting.",
        },
        caregivers: {
          name: "Patients' families or caregivers",
          description: "People who help manage care for a patient with their consent.",
        },
      },
    },
    technology: {
      devices: {
        desktop: {
          label: "Clinic devices",
          value: "Desktop workstations at reception and consultation rooms running in a modern browser.",
        },
        tablets: {
          label: "Clinic devices",
          value: "Tablets for clinicians and nurses, with responsive screens for bedside use.",
        },
        mobile: {
          label: "Patient access",
          value: "A mobile-friendly patient portal that works on low-end Android and iOS phones.",
        },
        both: {
          label: "Clinic and patient devices",
          value: "Desktop workstations for staff, tablets for clinicians, and a mobile-friendly patient portal.",
        },
      },
    },
    integrations: {
      integrations: {
        ehr: {
          name: "Existing EHR or EMR",
          detail: "Two-way exchange with an existing electronic record system; confirm which records move and how often.",
        },
        "lab-system": {
          name: "Laboratory system",
          detail: "Lab orders and results exchanged with the laboratory's system or a secure upload workflow.",
        },
        pharmacy: {
          name: "Pharmacy system",
          detail: "Prescriptions sent to or reconciled with a pharmacy system.",
        },
        "sms-email": {
          name: "SMS and email delivery",
          detail: "An SMS and email provider for appointment confirmations, reminders, and follow-ups.",
        },
      },
    },
    ignored: {
      appointments: ["none"],
      integrations: ["none"],
      compliance: ["not-sure"],
    },
  },
  problem: () =>
    "Patient information is spread across paper files and disconnected systems, appointments and follow-ups depend on phone calls, and staff spend time chasing records instead of providing care.",
  outcome: () =>
    "Clinic staff have one reliable view of patient information, patients spend less time on admin, and reminders and follow-ups are not missed.",
  title: ({ input }) => {
    if (/\bpharmacy\b/i.test(input)) return "Pharmacy Management System";
    if (/\btelemedicine\b|\btelehealth\b/i.test(input)) return "Telemedicine Platform";
    if (/\bhospital\b/i.test(input)) return "Hospital Management System";
    if (/\bclinic\b|\bmedical centre\b|\bmedical center\b/i.test(input)) return "Clinic Management System";
    return "Digital Healthcare Management System";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} for clinic staff, with a responsive patient-facing experience.`
          : "A responsive web application is proposed for clinic staff and patients, with tablet support for clinicians.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Data storage",
      value: "A secure relational database with encrypted backups, point-in-time recovery, and per-record audit history.",
      source: "assumed",
    },
    {
      label: "Access control",
      value: "Role-based accounts for doctors, nurses, reception, and administrators, with server-side checks on every request.",
      source: "assumed",
    },
    {
      label: "Integrations",
      value: "Standards-based exchange (for example HL7 or FHIR) where an existing clinical system must be connected (to be confirmed).",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: [
      "Which health-data regulations apply (for example HIPAA or GDPR), and what audit evidence will be required?",
    ],
    platform: [
      "Which devices will staff use day to day, and do patients need a mobile-friendly portal?",
    ],
    integrations: [
      "Does the system need to exchange data with an existing EHR, laboratory, pharmacy, or SMS provider?",
    ],
    metrics: [
      "Which measures matter most — waiting time, missed appointments, record retrieval time, or follow-up adherence?",
    ],
    nonFunctional: [
      "What are the required uptime, backup, and audit-logging expectations?",
    ],
    problem: ["Does the inferred problem statement match the pressure your clinic is facing?"],
    users: ["Who will use the system — patients, clinicians, reception, or administrators?"],
  },
  questions: [
    {
      id: "q-hc-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 94,
      kind: "multi",
      prompt: "Who will use the system?",
      help: "Select every group that needs access. Roles and permissions follow from this answer.",
      options: [
        { value: "patients", label: "Patients", hint: "Book visits, view records, receive reminders" },
        { value: "doctors", label: "Doctors", hint: "Review records and issue prescriptions" },
        { value: "nurses", label: "Nurses", hint: "Record vitals and care tasks" },
        { value: "reception", label: "Reception and front desk", hint: "Register patients and manage schedules" },
        { value: "administrators", label: "Clinic administrators", hint: "Manage users, schedules, and reports" },
        { value: "caregivers", label: "Patients' families or caregivers", hint: "Help manage care with consent" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-hc-records",
      field: "records",
      dimension: "functional",
      order: 30,
      priority: 90,
      kind: "multi",
      prompt: "Which patient information should the system manage?",
      help: "Select all that apply. Only selected items become requirements.",
      options: [
        { value: "demographics", label: "Registration and contact details" },
        { value: "medical-history", label: "Medical history and allergies" },
        { value: "prescriptions", label: "Prescriptions and medication" },
        { value: "labs", label: "Lab and diagnostic results" },
        { value: "vitals", label: "Vitals readings" },
        { value: "notes", label: "Consultation notes" },
      ],
      allowOther: true,
      otherLabel: "Another record type",
      when: (ctx) => !ctx.featureIds.has("patient-records"),
    },
    {
      id: "q-hc-appointments",
      field: "appointments",
      dimension: "functional",
      order: 31,
      priority: 86,
      kind: "multi",
      prompt: "Which appointment workflows are needed?",
      help: "Select the workflows that belong in the first release, or choose 'Not needed'.",
      options: [
        { value: "online-booking", label: "Online appointment requests", hint: "Patients request visits; reception confirms" },
        { value: "staff-schedule", label: "Staff schedule management", hint: "One view of clinicians, rooms, and slots" },
        { value: "reschedule-cancel", label: "Rescheduling and cancellation", hint: "Freed slots become available immediately" },
        { value: "none", label: "Not needed for this release", hint: "Leave appointments out of scope" },
      ],
      allowOther: true,
      otherLabel: "Another workflow",
      when: (ctx) => !ctx.featureIds.has("appointments"),
    },
    {
      id: "q-hc-compliance",
      field: "compliance",
      dimension: "constraints",
      order: 70,
      priority: 88,
      kind: "multi",
      prompt: "Which privacy and compliance obligations apply?",
      help: "These become constraints and non-functional requirements. Choose 'Not sure' if they still need confirming.",
      options: [
        { value: "hipaa", label: "HIPAA", hint: "US health information privacy and security" },
        { value: "gdpr", label: "GDPR", hint: "EU personal and health data protection" },
        { value: "local-rules", label: "Local health-data rules", hint: "National or regional regulations" },
        { value: "audit-log", label: "Audit logging", hint: "Record who viewed or changed each record" },
        { value: "role-access", label: "Role-based access", hint: "Limit records by staff role" },
        { value: "not-sure", label: "Not sure yet", hint: "Keep compliance open as an assumption" },
      ],
      allowOther: true,
      otherLabel: "Another obligation",
    },
    {
      id: "q-hc-devices",
      field: "devices",
      dimension: "platform",
      order: 40,
      priority: 82,
      kind: "single",
      prompt: "Which devices do staff and patients need to use?",
      help: "This shapes the interface, responsive design, and testing plan.",
      options: [
        { value: "desktop", label: "Clinic desktop workstations", hint: "Reception and consultation rooms" },
        { value: "tablets", label: "Tablets for clinicians", hint: "Bedside or ward use" },
        { value: "mobile", label: "Patient mobile access", hint: "A responsive portal for patients" },
        { value: "both", label: "Desktops, tablets, and patient phones", hint: "One responsive system for all" },
      ],
      allowOther: true,
      otherLabel: "Something else",
    },
    {
      id: "q-hc-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 80,
      kind: "multi",
      prompt: "Does the system need to connect to existing clinical tools?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [
        { value: "ehr", label: "Existing EHR or EMR", hint: "Electronic patient record system" },
        { value: "lab-system", label: "Laboratory system", hint: "Lab orders and results" },
        { value: "pharmacy", label: "Pharmacy system", hint: "Prescriptions and dispensing" },
        { value: "sms-email", label: "SMS and email delivery", hint: "Reminders and confirmations" },
        { value: "none", label: "None — standalone", hint: "No external connections in the first release" },
      ],
      allowOther: true,
      otherLabel: "Another system",
      when: (ctx) => ctx.finding("integrations").status !== "found",
    },
    {
      id: "q-hc-privacy",
      field: "privacy",
      dimension: "nonFunctional",
      order: 50,
      priority: 76,
      kind: "multi",
      prompt: "Which data protection needs matter most?",
      help: "Select any that apply. These become non-functional requirements.",
      options: [
        { value: "data-minimisation", label: "Collect only the data needed", hint: "Minimum necessary patient information" },
        { value: "consent", label: "Track patient consent", hint: "For communications and data sharing" },
        { value: "encryption", label: "Encrypt data in transit and at rest", hint: "Keys managed outside application code" },
      ],
    },
    {
      id: "q-hc-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 74,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Budget, timeline, rollout limits, existing systems, or regulatory deadlines. One line is enough.",
      placeholder: "e.g. Roll out to one clinic first, budget around $25k, must follow local health-data rules",
      maxLength: 600,
    },
    {
      id: "q-hc-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the healthcare system solve?",
      help: "One or two sentences about how the clinic copes today and where it breaks down.",
      placeholder: "e.g. Paper files go missing, patients wait on the phone to book, and follow-ups are missed.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
  extractEntities: () => ({}),
};
