import { useMemo, useState, type FormEvent } from 'react';
import { CalendarPlus, Search, Trash2, UserPlus, X } from 'lucide-react';
import {
  DEMO_DEPARTMENTS,
  DEMO_INSURERS,
  DEMO_PHYSICIANS,
} from '../data/demoData';
import type { Patient, PatientStatus } from '../types/clinic';

interface PatientsViewProps {
  patients: Patient[];
  showFormInitially?: boolean;
  onRegisterPatient: (input: Omit<Patient, 'id' | 'mrn' | 'registeredAt'>) => Patient;
  onUpdateStatus: (patientId: string, status: PatientStatus) => void;
  onRemovePatient: (patientId: string) => void;
  onBookForPatient: (patientId: string) => void;
}

const STATUS_FILTER_OPTIONS: Array<'All' | PatientStatus> = [
  'All',
  'Active',
  'Intake',
  'Follow-Up',
];

const STATUS_COLORS: Record<PatientStatus, string> = {
  Active: 'text-emerald-700',
  Intake: 'text-amber-700',
  'Follow-Up': 'text-teal-700',
};

export function PatientsView({
  patients,
  showFormInitially = false,
  onRegisterPatient,
  onUpdateStatus,
  onRemovePatient,
  onBookForPatient,
}: PatientsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PatientStatus>('All');
  const [formOpen, setFormOpen] = useState(showFormInitially);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('1990-05-15');
  const [gender, setGender] = useState<Patient['gender']>('Female');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState<string>(DEMO_DEPARTMENTS[0]);
  const [primaryPhysician, setPrimaryPhysician] = useState<string>(DEMO_PHYSICIANS[0].name);
  const [insuranceProvider, setInsuranceProvider] = useState<string>(DEMO_INSURERS[0]);
  const [reasonForVisit, setReasonForVisit] = useState('');
  const [status, setStatus] = useState<PatientStatus>('Intake');
  const [formError, setFormError] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const filteredPatients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return patients.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!query) return true;
      return (
        p.fullName.toLowerCase().includes(query) ||
        p.mrn.toLowerCase().includes(query) ||
        p.department.toLowerCase().includes(query) ||
        p.primaryPhysician.toLowerCase().includes(query)
      );
    });
  }, [patients, searchQuery, statusFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setFormError('Please enter a fictional patient name.');
      return;
    }
    if (!reasonForVisit.trim()) {
      setFormError('Please enter a brief reason for visit.');
      return;
    }

    const created = onRegisterPatient({
      fullName: fullName.trim(),
      dateOfBirth: dateOfBirth || '1990-01-01',
      gender,
      phone: phone.trim() || '(555) 010-0000',
      department,
      primaryPhysician,
      insuranceProvider,
      reasonForVisit: reasonForVisit.trim(),
      status,
    });

    setFormError('');
    setFeedbackMessage(`Registered fictional patient ${created.fullName} (${created.mrn}).`);
    setFullName('');
    setPhone('');
    setReasonForVisit('');
    setFormOpen(false);
    window.setTimeout(() => setFeedbackMessage(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Patient registration
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Add and manage fictional sample profiles. Do not enter real patient information.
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
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          <span>{formOpen ? 'Close form' : 'Register patient'}</span>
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
                New demo patient intake
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Guest Demo Mode – Sample data only. Stored locally in your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
              aria-label="Close registration form"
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
              <span className="text-xs font-medium text-slate-700">Full name (fictional)</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Jordan Rivera"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Date of birth</span>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Gender</span>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Patient['gender'])}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Sample phone (optional)</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 010-1234"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Department</span>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              >
                {DEMO_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Assigned physician</span>
              <select
                value={primaryPhysician}
                onChange={(e) => setPrimaryPhysician(e.target.value)}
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
              <span className="text-xs font-medium text-slate-700">Insurance plan (demo)</span>
              <select
                value={insuranceProvider}
                onChange={(e) => setInsuranceProvider(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              >
                {DEMO_INSURERS.map((plan) => (
                  <option key={plan} value={plan}>
                    {plan}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Initial status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PatientStatus)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              >
                <option value="Intake">Intake</option>
                <option value="Active">Active</option>
                <option value="Follow-Up">Follow-Up</option>
              </select>
            </label>

            <label className="block space-y-1.5 md:col-span-3">
              <span className="text-xs font-medium text-slate-700">Reason for visit</span>
              <input
                type="text"
                value={reasonForVisit}
                onChange={(e) => setReasonForVisit(e.target.value)}
                placeholder="e.g., Routine annual check-up and lab panel review"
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
              Save demo patient
            </button>
          </div>
        </form>
      )}

      {/* Search and interactive filter controls */}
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
            placeholder="Search name, MRN, department, or physician..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start overflow-x-auto max-w-full">
          {STATUS_FILTER_OPTIONS.map((option) => (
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

      {/* Patient directory table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredPatients.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-600">
              No demo patients match your current search or status filter.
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
                  <th className="py-3 pl-5 pr-3">MRN</th>
                  <th className="py-3 px-3">Patient</th>
                  <th className="py-3 px-3 hidden md:table-cell">Department / Physician</th>
                  <th className="py-3 px-3 hidden lg:table-cell">Insurance</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    onClick={() => setSelectedPatient(patient)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {patient.mrn}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-medium text-slate-900">{patient.fullName}</div>
                      <div className="text-xs text-slate-500 md:hidden mt-0.5">
                        {patient.department} · {patient.primaryPhysician}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 hidden md:table-cell text-slate-600">
                      <div>{patient.department}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {patient.primaryPhysician}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 hidden lg:table-cell text-xs text-slate-600">
                      {patient.insuranceProvider}
                    </td>
                    <td
                      className="py-3.5 px-3 whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        aria-label={`Status for ${patient.fullName}`}
                        value={patient.status}
                        onChange={(e) =>
                          onUpdateStatus(patient.id, e.target.value as PatientStatus)
                        }
                        className={`text-xs font-medium bg-transparent border border-slate-200 rounded-md px-2 py-1 focus:outline-none focus:border-teal-600 cursor-pointer ${STATUS_COLORS[patient.status]}`}
                      >
                        <option value="Active">Active</option>
                        <option value="Intake">Intake</option>
                        <option value="Follow-Up">Follow-Up</option>
                      </select>
                    </td>
                    <td
                      className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onBookForPatient(patient.id)}
                          title="Book appointment"
                          className="p-2 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors cursor-pointer"
                        >
                          <CalendarPlus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onRemovePatient(patient.id);
                            if (selectedPatient?.id === patient.id) {
                              setSelectedPatient(null);
                            }
                          }}
                          title="Remove demo record"
                          className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Patient detail drawer */}
      {selectedPatient && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/25"
          onClick={() => setSelectedPatient(null)}
        >
          <aside
            role="dialog"
            aria-label="Patient record details"
            className="w-full max-w-md bg-white h-full border-l border-slate-200 p-6 overflow-y-auto flex flex-col justify-between gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="font-mono text-xs text-slate-500 tabular-nums">
                    {selectedPatient.mrn} · Registered {selectedPatient.registeredAt}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-slate-900 mt-1">
                    {selectedPatient.fullName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPatient(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                  aria-label="Close patient details"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-5 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Date of birth</dt>
                  <dd className="font-mono text-slate-900 tabular-nums mt-1">
                    {selectedPatient.dateOfBirth}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Gender</dt>
                  <dd className="text-slate-900 mt-1">{selectedPatient.gender}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Sample phone</dt>
                  <dd className="font-mono text-slate-900 tabular-nums mt-1">
                    {selectedPatient.phone}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Status</dt>
                  <dd className={`font-medium mt-1 ${STATUS_COLORS[selectedPatient.status]}`}>
                    {selectedPatient.status}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-slate-500">Department & physician</dt>
                  <dd className="text-slate-900 mt-1">
                    {selectedPatient.department} · {selectedPatient.primaryPhysician}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-slate-500">Insurance plan (demo)</dt>
                  <dd className="text-slate-900 mt-1">{selectedPatient.insuranceProvider}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-slate-500">Reason for visit</dt>
                  <dd className="text-slate-800 leading-relaxed mt-1">
                    {selectedPatient.reasonForVisit}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const id = selectedPatient.id;
                  setSelectedPatient(null);
                  onBookForPatient(id);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                <span>Book appointment</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
