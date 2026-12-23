export type AppSection =
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'billing'
  | 'assistant'
  | 'welcome';

export type PatientStatus = 'Active' | 'Intake' | 'Follow-Up';

export type AppointmentStatus =
  | 'Scheduled'
  | 'Checked In'
  | 'Completed'
  | 'Cancelled';

export type VisitType =
  | 'New Consultation'
  | 'Follow-Up'
  | 'Annual Physical'
  | 'Lab Review'
  | 'Telehealth';

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface Patient {
  id: string;
  mrn: string;
  fullName: string;
  dateOfBirth: string;
  gender: 'Female' | 'Male' | 'Non-binary' | 'Prefer not to say';
  phone: string;
  department: string;
  primaryPhysician: string;
  insuranceProvider: string;
  reasonForVisit: string;
  status: PatientStatus;
  registeredAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  physician: string;
  department: string;
  date: string;
  time: string;
  durationMinutes: number;
  visitType: VisitType;
  room: string;
  notes: string;
  status: AppointmentStatus;
}

export interface InvoiceLineItem {
  id: string;
  code: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  issueDate: string;
  dueDate: string;
  insuranceProvider: string;
  insuranceAdjustment: number;
  items: InvoiceLineItem[];
  status: InvoiceStatus;
  paidAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface ClinicDemoState {
  patients: Patient[];
  appointments: Appointment[];
  invoices: Invoice[];
  chatMessages: ChatMessage[];
  lastResetAt: string;
}
