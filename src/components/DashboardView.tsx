import { ArrowRight, CalendarPlus, FilePlus2, MessageSquareText, UserPlus } from 'lucide-react';
import {
  calculateInvoiceBalance,
  formatCurrency,
} from '../data/demoData';
import type {
  Appointment,
  AppointmentStatus,
  AppSection,
  ClinicDemoState,
} from '../types/clinic';

interface DashboardViewProps {
  state: ClinicDemoState;
  onNavigate: (section: AppSection) => void;
  onUpdateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  onOpenNewPatient: () => void;
  onOpenNewAppointment: () => void;
  onOpenNewInvoice: () => void;
}

const APPOINTMENT_STATUS_COLORS: Record<AppointmentStatus, string> = {
  Scheduled: 'text-amber-700',
  'Checked In': 'text-teal-700',
  Completed: 'text-emerald-700',
  Cancelled: 'text-red-700',
};

export function DashboardView({
  state,
  onNavigate,
  onUpdateAppointmentStatus,
  onOpenNewPatient,
  onOpenNewAppointment,
  onOpenNewInvoice,
}: DashboardViewProps) {
  const today = new Date().toISOString().slice(0, 10);
  const todayAppointments = state.appointments
    .filter((a) => a.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  const openInvoices = state.invoices.filter((inv) => inv.status !== 'Paid');
  const openBalanceTotal = openInvoices.reduce(
    (sum, inv) => sum + calculateInvoiceBalance(inv),
    0
  );
  const paidTotal = state.invoices
    .filter((inv) => inv.status === 'Paid')
    .reduce((sum, inv) => sum + calculateInvoiceBalance(inv), 0);

  const overdueCount = state.invoices.filter((inv) => inv.status === 'Overdue').length;

  const recentInvoices = state.invoices.slice(0, 4);

  const nextAction = (apt: Appointment) => {
    if (apt.status === 'Scheduled') {
      return (
        <button
          type="button"
          onClick={() => onUpdateAppointmentStatus(apt.id, 'Checked In')}
          className="px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Check in
        </button>
      );
    }
    if (apt.status === 'Checked In') {
      return (
        <button
          type="button"
          onClick={() => onUpdateAppointmentStatus(apt.id, 'Completed')}
          className="px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Complete
        </button>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Clinic overview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Guest Demo Mode – Sample data only. Changes save locally in this browser.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('assistant')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageSquareText className="w-4 h-4" aria-hidden="true" />
          <span>Ask AI Assistant</span>
        </button>
      </div>

      {/* Single flat row with hairline dividers (no nested cards) */}
      <section
        aria-label="Key clinic metrics"
        className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 divide-x divide-slate-200"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Registered patients</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {state.patients.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {state.patients.filter((p) => p.status === 'Intake').length} awaiting intake
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Visits today</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {todayAppointments.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {todayAppointments.filter((a) => a.status === 'Checked In').length} checked in
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Open balance</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {formatCurrency(openBalanceTotal)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {openInvoices.length} open · {overdueCount} overdue
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Collected revenue</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums mt-2">
            {formatCurrency(paidTotal)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {state.invoices.filter((i) => i.status === 'Paid').length} paid statements
          </p>
        </div>
      </section>

      {/* Quick demo actions */}
      <section className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenNewPatient}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-teal-700" aria-hidden="true" />
          <span>Register patient</span>
        </button>
        <button
          type="button"
          onClick={onOpenNewAppointment}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4 text-teal-700" aria-hidden="true" />
          <span>Book appointment</span>
        </button>
        <button
          type="button"
          onClick={onOpenNewInvoice}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FilePlus2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
          <span>Create invoice</span>
        </button>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Today's schedule */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Today’s appointments
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                {today} · {todayAppointments.length} scheduled
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View schedule</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {todayAppointments.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No appointments scheduled for today yet.
              </p>
              <button
                type="button"
                onClick={onOpenNewAppointment}
                className="px-4 py-2 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
              >
                Book first appointment
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pl-5 pr-3">Time</th>
                    <th className="py-2.5 px-3">Patient</th>
                    <th className="py-2.5 px-3 hidden sm:table-cell">Provider / Room</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {todayAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {apt.time}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-900 whitespace-nowrap">
                          {apt.patientName}
                        </div>
                        <div className="text-xs text-slate-500 sm:hidden">
                          {apt.physician}
                        </div>
                      </td>
                      <td className="py-3 px-3 hidden sm:table-cell text-slate-600">
                        <span>{apt.physician}</span>
                        <span className="text-slate-400 mx-1.5" aria-hidden="true">·</span>
                        <span className="text-xs text-slate-500">{apt.room}</span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`text-xs font-medium ${APPOINTMENT_STATUS_COLORS[apt.status]}`}>
                          {apt.status}
                        </span>
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right">{nextAction(apt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Billing snapshot */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Recent statements
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Fictional demo billing records
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('billing')}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View billing</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentInvoices.map((inv) => {
              const balance = calculateInvoiceBalance(inv);
              const statusTone =
                inv.status === 'Paid'
                  ? 'text-emerald-700'
                  : inv.status === 'Overdue'
                  ? 'text-red-700'
                  : 'text-amber-700';

              return (
                <div
                  key={inv.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {inv.patientName}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                      {inv.invoiceNumber} · Due {inv.dueDate}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {formatCurrency(balance)}
                    </p>
                    <p className={`text-xs font-medium ${statusTone}`}>{inv.status}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
