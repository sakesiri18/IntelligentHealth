import { useCallback, useEffect, useState } from 'react';
import { createInitialDemoState } from '../data/demoData';
import type {
  Appointment,
  AppointmentStatus,
  ChatMessage,
  ClinicDemoState,
  Invoice,
  InvoiceLineItem,
  Patient,
  PatientStatus,
} from '../types/clinic';

const STORAGE_KEY = 'mediadmin_ai_guest_demo_v1';

function loadInitialState(): ClinicDemoState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw) as Partial<ClinicDemoState>;
    if (
      Array.isArray(parsed.patients) &&
      Array.isArray(parsed.appointments) &&
      Array.isArray(parsed.invoices) &&
      Array.isArray(parsed.chatMessages)
    ) {
      return {
        patients: parsed.patients,
        appointments: parsed.appointments,
        invoices: parsed.invoices,
        chatMessages: parsed.chatMessages,
        lastResetAt:
          typeof parsed.lastResetAt === 'string'
            ? parsed.lastResetAt
            : new Date().toISOString(),
      };
    }
  } catch {
    // Fallback cleanly to fresh sample state if storage is malformed or unavailable.
  }
  return createInitialDemoState();
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function useDemoStore() {
  const [state, setState] = useState<ClinicDemoState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing contexts.
    }
  }, [state]);

  const registerPatient = useCallback(
    (input: Omit<Patient, 'id' | 'mrn' | 'registeredAt'>) => {
      const nextMrnNum = 1041 + state.patients.length + Math.floor(Math.random() * 20);
      const newPatient: Patient = {
        ...input,
        id: generateId('pat'),
        mrn: `DEMO-${nextMrnNum}`,
        registeredAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        patients: [newPatient, ...prev.patients],
      }));
      return newPatient;
    },
    [state.patients.length]
  );

  const updatePatientStatus = useCallback((patientId: string, status: PatientStatus) => {
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => (p.id === patientId ? { ...p, status } : p)),
    }));
  }, []);

  const removePatient = useCallback((patientId: string) => {
    setState((prev) => ({
      ...prev,
      patients: prev.patients.filter((p) => p.id !== patientId),
    }));
  }, []);

  const bookAppointment = useCallback((input: Omit<Appointment, 'id'>) => {
    const newAppointment: Appointment = {
      ...input,
      id: generateId('apt'),
    };
    setState((prev) => ({
      ...prev,
      appointments: [newAppointment, ...prev.appointments].sort((a, b) =>
        `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
      ),
    }));
    return newAppointment;
  }, []);

  const updateAppointmentStatus = useCallback(
    (appointmentId: string, status: AppointmentStatus) => {
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((apt) =>
          apt.id === appointmentId ? { ...apt, status } : apt
        ),
      }));
    },
    []
  );

  const deleteAppointment = useCallback((appointmentId: string) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.filter((apt) => apt.id !== appointmentId),
    }));
  }, []);

  const createInvoice = useCallback(
    (input: {
      patientId: string;
      patientName: string;
      insuranceProvider: string;
      insuranceAdjustment: number;
      dueDate: string;
      items: Omit<InvoiceLineItem, 'id'>[];
    }) => {
      const nextNum = 401 + state.invoices.length + Math.floor(Math.random() * 15);
      const newInvoice: Invoice = {
        id: generateId('inv'),
        invoiceNumber: `INV-2026-${nextNum}`,
        patientId: input.patientId,
        patientName: input.patientName,
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate: input.dueDate,
        insuranceProvider: input.insuranceProvider,
        insuranceAdjustment: Math.max(0, input.insuranceAdjustment),
        items: input.items.map((item) => ({ ...item, id: generateId('li') })),
        status: 'Pending',
      };
      setState((prev) => ({
        ...prev,
        invoices: [newInvoice, ...prev.invoices],
      }));
      return newInvoice;
    },
    [state.invoices.length]
  );

  const markInvoicePaid = useCallback((invoiceId: string) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, status: 'Paid', paidAt: new Date().toISOString().slice(0, 10) }
          : inv
      ),
    }));
  }, []);

  const deleteInvoice = useCallback((invoiceId: string) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.filter((inv) => inv.id !== invoiceId),
    }));
  }, []);

  const appendChatMessages = useCallback((messages: ChatMessage[]) => {
    setState((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, ...messages],
    }));
  }, []);

  const clearChat = useCallback(() => {
    const fresh = createInitialDemoState();
    setState((prev) => ({
      ...prev,
      chatMessages: fresh.chatMessages,
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage failures.
    }
  }, []);

  return {
    state,
    registerPatient,
    updatePatientStatus,
    removePatient,
    bookAppointment,
    updateAppointmentStatus,
    deleteAppointment,
    createInvoice,
    markInvoicePaid,
    deleteInvoice,
    appendChatMessages,
    clearChat,
    resetDemoData,
  };
}
