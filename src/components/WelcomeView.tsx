import { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  MessageSquareText,
  Receipt,
  RotateCcw,
  Users,
} from 'lucide-react';
import type { AppSection } from '../types/clinic';

interface WelcomeViewProps {
  onEnterSection: (section: AppSection) => void;
  onResetDemoData: () => void;
  counts: {
    patients: number;
    appointments: number;
    openInvoices: number;
  };
}

const WELCOME_IMAGE_PATH = '/src/assets/images/welcome_clinic_hero_1798035493219.jpg';

export function WelcomeView({
  onEnterSection,
  onResetDemoData,
  counts,
}: WelcomeViewProps) {
  const [imageError, setImageError] = useState(false);

  const modules: Array<{
    id: AppSection;
    number: string;
    title: string;
    description: string;
    meta: string;
    icon: typeof Users;
  }> = [
    {
      id: 'patients',
      number: '01',
      title: 'Patient Registration',
      description: 'Register fictional patient profiles, review intake records, and update care statuses locally.',
      meta: `${counts.patients} sample records`,
      icon: Users,
    },
    {
      id: 'appointments',
      number: '02',
      title: 'Appointment Booking',
      description: 'Schedule outpatient consultations, assign rooms and physicians, and step through check-in workflows.',
      meta: `${counts.appointments} scheduled visits`,
      icon: CalendarDays,
    },
    {
      id: 'billing',
      number: '03',
      title: 'Billing & Invoicing',
      description: 'Create itemized sample invoices with service codes, insurance adjustments, and instant payment status.',
      meta: `${counts.openInvoices} open statements`,
      icon: Receipt,
    },
    {
      id: 'assistant',
      number: '04',
      title: 'AI Clinic Assistant',
      description: 'Ask operational questions grounded in the live fictional dataset, draft reminders, or summarize schedules.',
      meta: 'Live Gemini chat',
      icon: MessageSquareText,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <p className="text-xs font-medium text-teal-800 tracking-wide">
              Guest Demo Mode – Sample data only.
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 leading-[1.15] [text-wrap:balance]">
              Modern clinic operations, open without sign-up
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-600 max-w-xl">
              Explore MediAdmin AI immediately using fictional patient, scheduling, and billing records stored locally in your browser. No email address, phone number, password, or verification code is required.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onEnterSection('dashboard')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <span>Continue as Guest</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onResetDemoData}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-full bg-slate-100">
          {!imageError ? (
            <img
              src={WELCOME_IMAGE_PATH}
              alt="Sunlit minimalist outpatient clinic reception interior"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-slate-100 via-teal-50/40 to-slate-200 flex items-center justify-center p-8 text-center">
              <div className="space-y-2 max-w-xs">
                <p className="font-display text-lg font-semibold text-slate-800">
                  MediAdmin AI
                </p>
                <p className="text-sm text-slate-600">
                  Clinic Administration Demo Workspace
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Explore demo modules
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select any workspace directly to test interactive clinic workflows.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onEnterSection(mod.id)}
                className="group text-left p-6 flex flex-col justify-between gap-6 hover:bg-slate-50/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-teal-700"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono tabular-nums">{mod.number}</span>
                    <Icon className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 group-hover:text-teal-800 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {mod.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">{mod.meta}</span>
                  <span className="font-medium text-teal-700 group-hover:translate-x-0.5 transition-transform">
                    Open
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
