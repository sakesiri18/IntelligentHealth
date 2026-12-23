import { useMemo, useState, type FormEvent } from 'react';
import { CalendarPlus, Search, Trash2, X } from 'lucide-react';
import {
  DEMO_PHYSICIANS,
  DEMO_ROOMS,
} from '../data/demoData';
import type {
  Appointment,
  AppointmentStatus,
  Patient,
  VisitType,
} from '../types/clinic';

interface AppointmentsViewProps {
  appointments: Appointment[];
  patients: Patient[];
  showFormInitially?: boolean;
  preselectedPatientId?: string | null;
  onBookAppointment: (input: Omit<Appointment, 'id'>) => Appointment;
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus) => void;
  onDeleteAppointment: (appointmentId: string) => void;
}

const FILTER_OPTIONS: Array<'All' | AppointmentStatus> = [
  'All',
  'Scheduled',
  'Checked In',
  'Completed',
  'Cancelled',
];

const VISIT_TYPES: VisitType[] = [
  'New Consultation',
  'Follow-Up',
  'Annual Physical',
  'Lab Review',
  'Telehealth',
];

const STATUS_TEXT_COLOR: Record<AppointmentStatus, string> = {
  Scheduled: 'text-amber-700',
  'Checked In': 'text-teal-700',
  Completed: 'text-emerald-700',
  Cancelled: 'text-red-700',
};

export function AppointmentsView({
  appointments,
  patients,
  showFormInitially = false,
  preselectedPatientId = null,
  onBookAppointment,
  onUpdateStatus,
  onDeleteAppointment,
}: AppointmentsViewProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [formOpen, setFormOpen] = useState(showFormInitially || Boolean(preselectedPatientId));
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [formError, setFormError] = useState('');

  const initialPatientId = preselectedPatientId || patients[0]?.id || '';
  const [patientId, setPatientId] = useState(initialPatientId);
  const [physician, setPhysician] = useState(DEMO_PHYSICIANS[0].name);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('11:30');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [visitType, setVisitType] = useState<VisitType>('Follow-Up');
  const [room, setRoom] = useState<string>(DEMO_ROOMS[0]);
  const [notes, setNotes] = useState('');

  const filteredAppointments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return appointments.filter((apt) => {
      if (statusFilter !== 'All' && apt.status !== statusFilter) return false;
      if (!query) return true;
      return (
        apt.patientName.toLowerCase().includes(query) ||
        apt.physician.toLowerCase().includes(query) ||
        apt.department.toLowerCase().includes(query) ||
        apt.visitType.toLowerCase().includes(query) ||
        apt.room.toLowerCase().includes(query)
      );
    });
  }, [appointments, searchQuery, statusFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      setFormError('Please select a fictional demo patient first.');
      return;
    }
    if (!date || !time) {
      setFormError('Please select a date and time slot.');
      return;
    }

    const doc = DEMO_PHYSICIANS.find((d) => d.name === physician) || DEMO_PHYSICIANS[0];
    const booked = onBookAppointment({
      patientId: patient.id,
      patientName: patient.fullName,
      physician: doc.name,
      department: doc.department,
      date,
      time,
      durationMinutes,
      visitType,
      room,
      notes: notes.trim() || 'Booked via Guest Demo Mode.',
      status: 'Scheduled',
    });

    setFormError('');
    setNotes('');
    setFormOpen(false);
    setFeedbackMessage(
      `Booked ${booked.visitType} for ${booked.patientName} on ${booked.date} at ${booked.time}.`
    );
    window.setTimeout(() => setFeedbackMessage(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Appointments
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Schedule demo consultations, assign rooms, and track front-desk check-in progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormOpen((open) => !open);
            setFormError('');
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4" aria-hidden="true" />
          <span>{formOpen ? 'Close form' : 'Book appointment'}</span>
        </button>
      </div>

      {feedbackMessage && (
        <div
          role="status"
          className="px-4 py-3 text-sm text-teal-900 bg-teal-50 border border-teal-200 rounded-lg"
        >
          {feedbackMessage}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Book demo appointment
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Guest Demo Mode – Sample data only.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
              aria-label="Close booking form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <p role="alert" className="text-sm text-red-700">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Patient (demo)</span>
              <select
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.mrn})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Physician</span>
              <select
                value={physician}
                onChange={(e) => setPhysician(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              >
                {DEMO_PHYSICIANS.map((doc) => (
                  <option key={doc.name} value={doc.name}>
                    {doc.name} ({doc.department})
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Visit type</span>
              <select
                value={visitType}
                onChange={(e) => setVisitType(e.target.value as VisitType)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              >
                {VISIT_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Time</span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Room / Duration</span>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
                >
                  {DEMO_ROOMS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
                >
                  <option value={20}>20 min</option>
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
            </label>

            <label className="block space-y-1.5 md:col-span-3">
              <span className="text-xs font-medium text-slate-700">Front-desk notes</span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional preparation or check-in note"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
            >
              Confirm booking
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient, physician, visit type, or room..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto max-w-full">
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatusFilter(option)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === option
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredAppointments.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-600">
              No appointments match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="px-4 py-2 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3">Date & time</th>
                  <th className="py-3 px-3">Patient</th>
                  <th className="py-3 px-3 hidden md:table-cell">Provider / Department</th>
                  <th className="py-3 px-3 hidden lg:table-cell">Visit & room</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAppointments.map((apt) => (
                  <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 pl-5 pr-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      <div>{apt.date}</div>
                      <div className="text-slate-500 mt-0.5">
                        {apt.time} · {apt.durationMinutes}m
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-medium text-slate-900">{apt.patientName}</div>
                      <div className="text-xs text-slate-500 md:hidden mt-0.5">
                        {apt.physician} · {apt.room}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell text-slate-600">
                      <div>{apt.physician}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{apt.department}</div>
                    </td>
                    <td className="py-3.5 px-3 hidden lg:table-cell text-slate-600">
                      <div>{apt.visitType}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{apt.room}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <select
                        aria-label={`Status for ${apt.patientName} appointment`}
                        value={apt.status}
                        onChange={(e) =>
                          onUpdateStatus(apt.id, e.target.value as AppointmentStatus)
                        }
                        className={`text-xs font-medium bg-transparent border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-teal-600 cursor-pointer ${STATUS_TEXT_COLOR[apt.status]}`}
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Checked In">Checked In</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDeleteAppointment(apt.id)}
                        title="Remove demo appointment"
                        className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
