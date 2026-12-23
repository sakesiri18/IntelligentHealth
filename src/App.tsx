import { useState } from 'react';
import {
  CalendarDays,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Receipt,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { AppointmentsView } from './components/AppointmentsView';
import { AssistantView } from './components/AssistantView';
import { BillingView } from './components/BillingView';
import { DashboardView } from './components/DashboardView';
import { PatientsView } from './components/PatientsView';
import { WelcomeView } from './components/WelcomeView';
import { useDemoStore } from './hooks/useDemoStore';
import type { AppSection } from './types/clinic';

const NAV_ITEMS: Array<{
  id: AppSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'billing', label: 'Billing', icon: Receipt },
  { id: 'assistant', label: 'AI Assistant', icon: MessageSquareText },
  { id: 'welcome', label: 'Welcome', icon: Home },
];

const SECTION_TITLES: Record<AppSection, string> = {
  dashboard: 'Dashboard',
  patients: 'Patients',
  appointments: 'Appointments',
  billing: 'Billing',
  assistant: 'AI Assistant',
  welcome: 'Welcome',
};

export default function App() {
  const {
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
  } = useDemoStore();

  // Opens directly in Guest Demo Mode without mandatory sign-up or login.
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetNotice, setResetNotice] = useState('');

  // Quick-launch flags so dashboard actions open the relevant form immediately.
  const [openPatientForm, setOpenPatientForm] = useState(false);
  const [openAppointmentForm, setOpenAppointmentForm] = useState(false);
  const [preselectedPatientId, setPreselectedPatientId] = useState<string | null>(null);
  const [openInvoiceForm, setOpenInvoiceForm] = useState(false);

  const navigate = (section: AppSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    setConfirmingReset(false);
    if (section !== 'patients') setOpenPatientForm(false);
    if (section !== 'appointments') {
      setOpenAppointmentForm(false);
      setPreselectedPatientId(null);
    }
    if (section !== 'billing') setOpenInvoiceForm(false);
  };

  const handleResetConfirm = () => {
    resetDemoData();
    setConfirmingReset(false);
    setMobileMenuOpen(false);
    setResetNotice('Demo data reset to the original fictional clinic sample.');
    window.setTimeout(() => setResetNotice(''), 4000);
  };

  const openCountMap: Partial<Record<AppSection, number>> = {
    patients: state.patients.length,
    appointments: state.appointments.filter((a) => a.status === 'Scheduled' || a.status === 'Checked In').length,
    billing: state.invoices.filter((i) => i.status !== 'Paid').length,
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="h-[60px] px-5 flex items-center justify-between border-b border-slate-200">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            MediAdmin AI
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Workspace modules" className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const count = openCountMap[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                {typeof count === 'number' && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 space-y-1.5">
        <p className="text-xs font-medium text-slate-800">Guest access active</p>
        <p className="text-xs text-slate-500 leading-relaxed">
          No account or sign-up required. Demo changes stay in this browser.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900 flex">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-slate-900/30"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            role="dialog"
            aria-label="Mobile navigation"
            className="w-[272px] max-w-[85vw] h-full bg-white border-r border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[56px] lg:h-[60px] bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="font-medium text-slate-500 whitespace-nowrap shrink-0 hidden sm:inline">
                MediAdmin AI
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-slate-900 truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 whitespace-nowrap">
              Guest Demo Mode – Sample data only.
            </span>
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleResetConfirm}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {resetNotice && (
            <div
              role="status"
              className="mb-6 px-4 py-3 text-sm text-teal-900 bg-teal-50 border border-teal-200 rounded-lg"
            >
              {resetNotice}
            </div>
          )}

          {activeSection === 'welcome' && (
            <WelcomeView
              onEnterSection={(section) => navigate(section)}
              onResetDemoData={() => setConfirmingReset(true)}
              counts={{
                patients: state.patients.length,
                appointments: state.appointments.length,
                openInvoices: state.invoices.filter((i) => i.status !== 'Paid').length,
              }}
            />
          )}

          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              onNavigate={navigate}
              onUpdateAppointmentStatus={updateAppointmentStatus}
              onOpenNewPatient={() => {
                setOpenPatientForm(true);
                setActiveSection('patients');
              }}
              onOpenNewAppointment={() => {
                setPreselectedPatientId(null);
                setOpenAppointmentForm(true);
                setActiveSection('appointments');
              }}
              onOpenNewInvoice={() => {
                setOpenInvoiceForm(true);
                setActiveSection('billing');
              }}
            />
          )}

          {activeSection === 'patients' && (
            <PatientsView
              patients={state.patients}
              showFormInitially={openPatientForm}
              onRegisterPatient={registerPatient}
              onUpdateStatus={updatePatientStatus}
              onRemovePatient={removePatient}
              onBookForPatient={(patientId) => {
                setPreselectedPatientId(patientId);
                setOpenAppointmentForm(true);
                setActiveSection('appointments');
              }}
            />
          )}

          {activeSection === 'appointments' && (
            <AppointmentsView
              appointments={state.appointments}
              patients={state.patients}
              showFormInitially={openAppointmentForm}
              preselectedPatientId={preselectedPatientId}
              onBookAppointment={bookAppointment}
              onUpdateStatus={updateAppointmentStatus}
              onDeleteAppointment={deleteAppointment}
            />
          )}

          {activeSection === 'billing' && (
            <BillingView
              invoices={state.invoices}
              patients={state.patients}
              showFormInitially={openInvoiceForm}
              onCreateInvoice={createInvoice}
              onMarkPaid={markInvoicePaid}
              onDeleteInvoice={deleteInvoice}
            />
          )}

          {activeSection === 'assistant' && (
            <AssistantView
              state={state}
              onAppendMessages={appendChatMessages}
              onClearChat={clearChat}
            />
          )}
        </main>
      </div>
    </div>
  );
}
