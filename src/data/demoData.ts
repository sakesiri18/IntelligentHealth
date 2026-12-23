import type { ClinicDemoState, Invoice } from '../types/clinic';

export const DEMO_DEPARTMENTS = [
  'Primary Care',
  'Cardiology',
  'Dermatology',
  'Orthopedics',
  'Pediatrics',
  'Internal Medicine',
] as const;

export const DEMO_PHYSICIANS: Array<{ name: string; department: string }> = [
  { name: 'Dr. Elena Rostova', department: 'Primary Care' },
  { name: 'Dr. Marcus Vance', department: 'Cardiology' },
  { name: 'Dr. Priya Nair', department: 'Internal Medicine' },
  { name: 'Dr. David Okafor', department: 'Orthopedics' },
  { name: 'Dr. Hannah Cho', department: 'Pediatrics' },
  { name: 'Dr. Thomas Reid', department: 'Dermatology' },
];

export const DEMO_INSURERS = [
  'Harbor Health Plan (Demo)',
  'Summit Care Mutual (Demo)',
  'Pacific Shield Group (Demo)',
  'Northstar Select (Demo)',
  'Self-Pay (Demo)',
] as const;

export const DEMO_ROOMS = [
  'Suite 102',
  'Suite 104',
  'Suite 201',
  'Suite 206',
  'Suite 304',
  'Video Room A',
] as const;

export const DEMO_SERVICE_CODES = [
  { code: '99213', description: 'Outpatient follow-up visit (15–20 min)', unitPrice: 145 },
  { code: '99204', description: 'Comprehensive new patient intake', unitPrice: 260 },
  { code: '99396', description: 'Preventive annual wellness exam', unitPrice: 210 },
  { code: '93000', description: 'Electrocardiogram (ECG) interpretation', unitPrice: 95 },
  { code: '80053', description: 'Comprehensive metabolic lab panel', unitPrice: 68 },
  { code: '73610', description: 'Targeted diagnostic X-ray imaging', unitPrice: 180 },
] as const;

export function calculateInvoiceSubtotal(invoice: Invoice): number {
  return invoice.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function calculateInvoiceBalance(invoice: Invoice): number {
  const subtotal = calculateInvoiceSubtotal(invoice);
  return Math.max(0, subtotal - invoice.insuranceAdjustment);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function createInitialDemoState(): ClinicDemoState {
  const today = new Date().toISOString().slice(0, 10);
  const addDays = (days: number): string => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  return {
    patients: [
      {
        id: 'pat-1',
        mrn: 'DEMO-1041',
        fullName: 'Maya Lin',
        dateOfBirth: '1991-04-12',
        gender: 'Female',
        phone: '(555) 014-2810',
        department: 'Primary Care',
        primaryPhysician: 'Dr. Elena Rostova',
        insuranceProvider: 'Harbor Health Plan (Demo)',
        reasonForVisit: 'Annual wellness exam and routine blood work',
        status: 'Active',
        registeredAt: addDays(-42),
      },
      {
        id: 'pat-2',
        mrn: 'DEMO-1042',
        fullName: 'Samuel Brooks',
        dateOfBirth: '1978-09-23',
        gender: 'Male',
        phone: '(555) 019-4432',
        department: 'Cardiology',
        primaryPhysician: 'Dr. Marcus Vance',
        insuranceProvider: 'Summit Care Mutual (Demo)',
        reasonForVisit: 'Blood pressure monitoring follow-up',
        status: 'Follow-Up',
        registeredAt: addDays(-28),
      },
      {
        id: 'pat-3',
        mrn: 'DEMO-1043',
        fullName: 'Carlos Mendez',
        dateOfBirth: '1985-11-05',
        gender: 'Male',
        phone: '(555) 012-7745',
        department: 'Orthopedics',
        primaryPhysician: 'Dr. David Okafor',
        insuranceProvider: 'Pacific Shield Group (Demo)',
        reasonForVisit: 'Right knee mobility evaluation after running strain',
        status: 'Active',
        registeredAt: addDays(-15),
      },
      {
        id: 'pat-4',
        mrn: 'DEMO-1044',
        fullName: 'Nadia Al-Mansoor',
        dateOfBirth: '1994-02-17',
        gender: 'Female',
        phone: '(555) 016-9083',
        department: 'Dermatology',
        primaryPhysician: 'Dr. Thomas Reid',
        insuranceProvider: 'Northstar Select (Demo)',
        reasonForVisit: 'Seasonal skin rash intake consultation',
        status: 'Intake',
        registeredAt: addDays(-4),
      },
      {
        id: 'pat-5',
        mrn: 'DEMO-1045',
        fullName: 'Owen Gallagher',
        dateOfBirth: '1969-07-30',
        gender: 'Male',
        phone: '(555) 018-5519',
        department: 'Internal Medicine',
        primaryPhysician: 'Dr. Priya Nair',
        insuranceProvider: 'Harbor Health Plan (Demo)',
        reasonForVisit: 'Quarterly cholesterol lab panel review',
        status: 'Follow-Up',
        registeredAt: addDays(-60),
      },
      {
        id: 'pat-6',
        mrn: 'DEMO-1046',
        fullName: 'Avery Patel',
        dateOfBirth: '2016-06-08',
        gender: 'Non-binary',
        phone: '(555) 011-3924',
        department: 'Pediatrics',
        primaryPhysician: 'Dr. Hannah Cho',
        insuranceProvider: 'Self-Pay (Demo)',
        reasonForVisit: 'School physical and immunization check',
        status: 'Active',
        registeredAt: addDays(-2),
      },
    ],
    appointments: [
      {
        id: 'apt-1',
        patientId: 'pat-1',
        patientName: 'Maya Lin',
        physician: 'Dr. Elena Rostova',
        department: 'Primary Care',
        date: today,
        time: '09:30',
        durationMinutes: 30,
        visitType: 'Annual Physical',
        room: 'Suite 102',
        notes: 'Fasting lab order already queued in intake packet.',
        status: 'Checked In',
      },
      {
        id: 'apt-2',
        patientId: 'pat-2',
        patientName: 'Samuel Brooks',
        physician: 'Dr. Marcus Vance',
        department: 'Cardiology',
        date: today,
        time: '10:45',
        durationMinutes: 30,
        visitType: 'Follow-Up',
        room: 'Suite 201',
        notes: 'Review 30-day home blood pressure log.',
        status: 'Scheduled',
      },
      {
        id: 'apt-3',
        patientId: 'pat-4',
        patientName: 'Nadia Al-Mansoor',
        physician: 'Dr. Thomas Reid',
        department: 'Dermatology',
        date: today,
        time: '13:15',
        durationMinutes: 20,
        visitType: 'New Consultation',
        room: 'Suite 304',
        notes: 'Guest intake form completed without portal account.',
        status: 'Scheduled',
      },
      {
        id: 'apt-4',
        patientId: 'pat-5',
        patientName: 'Owen Gallagher',
        physician: 'Dr. Priya Nair',
        department: 'Internal Medicine',
        date: today,
        time: '15:00',
        durationMinutes: 20,
        visitType: 'Telehealth',
        room: 'Video Room A',
        notes: 'Discuss metabolic panel trend and nutrition plan.',
        status: 'Scheduled',
      },
      {
        id: 'apt-5',
        patientId: 'pat-3',
        patientName: 'Carlos Mendez',
        physician: 'Dr. David Okafor',
        department: 'Orthopedics',
        date: addDays(1),
        time: '11:00',
        durationMinutes: 45,
        visitType: 'Follow-Up',
        room: 'Suite 206',
        notes: 'Post-imaging joint mobility review.',
        status: 'Scheduled',
      },
      {
        id: 'apt-6',
        patientId: 'pat-6',
        patientName: 'Avery Patel',
        physician: 'Dr. Hannah Cho',
        department: 'Pediatrics',
        date: addDays(-1),
        time: '14:00',
        durationMinutes: 30,
        visitType: 'Annual Physical',
        room: 'Suite 104',
        notes: 'School clearance form signed.',
        status: 'Completed',
      },
    ],
    invoices: [
      {
        id: 'inv-1',
        invoiceNumber: 'INV-2026-401',
        patientId: 'pat-1',
        patientName: 'Maya Lin',
        issueDate: addDays(-12),
        dueDate: addDays(18),
        insuranceProvider: 'Harbor Health Plan (Demo)',
        insuranceAdjustment: 165,
        items: [
          {
            id: 'li-1',
            code: '99396',
            description: 'Preventive annual wellness exam',
            quantity: 1,
            unitPrice: 210,
          },
          {
            id: 'li-2',
            code: '80053',
            description: 'Comprehensive metabolic lab panel',
            quantity: 1,
            unitPrice: 68,
          },
        ],
        status: 'Paid',
        paidAt: addDays(-4),
      },
      {
        id: 'inv-2',
        invoiceNumber: 'INV-2026-402',
        patientId: 'pat-2',
        patientName: 'Samuel Brooks',
        issueDate: addDays(-8),
        dueDate: addDays(22),
        insuranceProvider: 'Summit Care Mutual (Demo)',
        insuranceAdjustment: 120,
        items: [
          {
            id: 'li-3',
            code: '99213',
            description: 'Outpatient follow-up visit (15–20 min)',
            quantity: 1,
            unitPrice: 145,
          },
          {
            id: 'li-4',
            code: '93000',
            description: 'Electrocardiogram (ECG) interpretation',
            quantity: 1,
            unitPrice: 95,
          },
        ],
        status: 'Pending',
      },
      {
        id: 'inv-3',
        invoiceNumber: 'INV-2026-403',
        patientId: 'pat-3',
        patientName: 'Carlos Mendez',
        issueDate: addDays(-34),
        dueDate: addDays(-4),
        insuranceProvider: 'Pacific Shield Group (Demo)',
        insuranceAdjustment: 185,
        items: [
          {
            id: 'li-5',
            code: '99204',
            description: 'Comprehensive new patient intake',
            quantity: 1,
            unitPrice: 260,
          },
          {
            id: 'li-6',
            code: '73610',
            description: 'Targeted diagnostic X-ray imaging',
            quantity: 1,
            unitPrice: 180,
          },
        ],
        status: 'Overdue',
      },
      {
        id: 'inv-4',
        invoiceNumber: 'INV-2026-404',
        patientId: 'pat-6',
        patientName: 'Avery Patel',
        issueDate: addDays(-1),
        dueDate: addDays(29),
        insuranceProvider: 'Self-Pay (Demo)',
        insuranceAdjustment: 0,
        items: [
          {
            id: 'li-7',
            code: '99396',
            description: 'Preventive annual wellness exam',
            quantity: 1,
            unitPrice: 210,
          },
        ],
        status: 'Pending',
      },
    ],
    chatMessages: [
      {
        id: 'msg-welcome',
        role: 'assistant',
        text: 'Welcome to the MediAdmin AI Assistant demo. You are browsing fictional sample clinic records in Guest Demo Mode. Ask me to summarize today’s schedule, review pending or overdue balances, draft a patient reminder message, or walk through an intake checklist.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ],
    lastResetAt: new Date().toISOString(),
  };
}

export function buildClinicContextSummary(state: ClinicDemoState): string {
  const today = new Date().toISOString().slice(0, 10);
  const todayApts = state.appointments.filter((a) => a.date === today);
  const pendingInvoices = state.invoices.filter((i) => i.status !== 'Paid');
  const outstandingTotal = pendingInvoices.reduce(
    (sum, inv) => sum + calculateInvoiceBalance(inv),
    0
  );

  const patientLines = state.patients.slice(0, 15).map(
    (p) => `- ${p.fullName} (${p.mrn}), ${p.department}, ${p.primaryPhysician}, Status: ${p.status}, Reason: ${p.reasonForVisit}`
  );
  const aptLines = state.appointments.slice(0, 15).map(
    (a) => `- ${a.date} ${a.time}: ${a.patientName} with ${a.physician} (${a.visitType}, ${a.room}) [${a.status}]`
  );
  const invoiceLines = state.invoices.slice(0, 15).map(
    (inv) =>
      `- ${inv.invoiceNumber}: ${inv.patientName}, Balance due ${formatCurrency(
        calculateInvoiceBalance(inv)
      )}, Status: ${inv.status}, Due: ${inv.dueDate}`
  );

  return [
    `Date: ${today}`,
    `Total patients: ${state.patients.length}`,
    `Appointments today: ${todayApts.length} (Total scheduled records: ${state.appointments.length})`,
    `Open invoices: ${pendingInvoices.length} totaling ${formatCurrency(outstandingTotal)}`,
    '',
    'Patients:',
    ...patientLines,
    '',
    'Appointments:',
    ...aptLines,
    '',
    'Invoices:',
    ...invoiceLines,
  ].join('\n');
}
