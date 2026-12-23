import { useMemo, useState, type FormEvent } from 'react';
import { Check, FilePlus2, Plus, Search, Trash2, X } from 'lucide-react';
import {
  calculateInvoiceBalance,
  calculateInvoiceSubtotal,
  DEMO_SERVICE_CODES,
  formatCurrency,
} from '../data/demoData';
import type {
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
  Patient,
} from '../types/clinic';

interface BillingViewProps {
  invoices: Invoice[];
  patients: Patient[];
  showFormInitially?: boolean;
  onCreateInvoice: (input: {
    patientId: string;
    patientName: string;
    insuranceProvider: string;
    insuranceAdjustment: number;
    dueDate: string;
    items: Omit<InvoiceLineItem, 'id'>[];
  }) => Invoice;
  onMarkPaid: (invoiceId: string) => void;
  onDeleteInvoice: (invoiceId: string) => void;
}

const FILTER_OPTIONS: Array<'All' | InvoiceStatus> = [
  'All',
  'Pending',
  'Overdue',
  'Paid',
];

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  Paid: 'text-emerald-700',
  Pending: 'text-amber-700',
  Overdue: 'text-red-700',
};

export function BillingView({
  invoices,
  patients,
  showFormInitially = false,
  onCreateInvoice,
  onMarkPaid,
  onDeleteInvoice,
}: BillingViewProps) {
  const defaultDue = new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10);

  const [formOpen, setFormOpen] = useState(showFormInitially);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InvoiceStatus>('All');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [formError, setFormError] = useState('');

  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [dueDate, setDueDate] = useState(defaultDue);
  const [insuranceAdjustment, setInsuranceAdjustment] = useState('0');
  const [draftItems, setDraftItems] = useState<Array<Omit<InvoiceLineItem, 'id'>>>([
    { ...DEMO_SERVICE_CODES[0], quantity: 1 },
  ]);

  const totals = useMemo(() => {
    return invoices.reduce(
      (acc, inv) => {
        const balance = calculateInvoiceBalance(inv);
        if (inv.status === 'Paid') acc.paid += balance;
        if (inv.status === 'Pending') acc.pending += balance;
        if (inv.status === 'Overdue') acc.overdue += balance;
        acc.adjustments += inv.insuranceAdjustment;
        return acc;
      },
      { paid: 0, pending: 0, overdue: 0, adjustments: 0 }
    );
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      if (!query) return true;
      return (
        inv.invoiceNumber.toLowerCase().includes(query) ||
        inv.patientName.toLowerCase().includes(query) ||
        inv.insuranceProvider.toLowerCase().includes(query)
      );
    });
  }, [invoices, searchQuery, statusFilter]);

  const draftSubtotal = draftItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const parsedAdjustment = Math.max(0, Number(insuranceAdjustment) || 0);
  const draftBalance = Math.max(0, draftSubtotal - parsedAdjustment);

  const handleAddLineItem = () => {
    const nextCode = DEMO_SERVICE_CODES[draftItems.length % DEMO_SERVICE_CODES.length];
    setDraftItems((prev) => [...prev, { ...nextCode, quantity: 1 }]);
  };

  const handleServiceChange = (index: number, code: string) => {
    const svc = DEMO_SERVICE_CODES.find((s) => s.code === code);
    if (!svc) return;
    setDraftItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { code: svc.code, description: svc.description, unitPrice: svc.unitPrice, quantity: item.quantity }
          : item
      )
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      setFormError('Please select a fictional demo patient.');
      return;
    }
    if (draftItems.length === 0) {
      setFormError('Add at least one service line item.');
      return;
    }

    const created = onCreateInvoice({
      patientId: patient.id,
      patientName: patient.fullName,
      insuranceProvider: patient.insuranceProvider,
      insuranceAdjustment: parsedAdjustment,
      dueDate: dueDate || defaultDue,
      items: draftItems,
    });

    setFormError('');
    setFormOpen(false);
    setInsuranceAdjustment('0');
    setDraftItems([{ ...DEMO_SERVICE_CODES[0], quantity: 1 }]);
    setFeedbackMessage(`Created demo invoice ${created.invoiceNumber} for ${created.patientName}.`);
    window.setTimeout(() => setFeedbackMessage(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
            Billing & invoices
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Generate sample itemized statements, apply insurance adjustments, and test payment updates.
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
          <FilePlus2 className="w-4 h-4" aria-hidden="true" />
          <span>{formOpen ? 'Close form' : 'Create invoice'}</span>
        </button>
      </div>

      {/* Summary metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 divide-x divide-slate-200">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Collected</p>
          <p className="font-mono text-xl font-semibold text-emerald-700 tabular-nums mt-1.5">
            {formatCurrency(totals.paid)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="font-mono text-xl font-semibold text-amber-700 tabular-nums mt-1.5">
            {formatCurrency(totals.pending)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Overdue</p>
          <p className="font-mono text-xl font-semibold text-red-700 tabular-nums mt-1.5">
            {formatCurrency(totals.overdue)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Insurance adjustments</p>
          <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums mt-1.5">
            {formatCurrency(totals.adjustments)}
          </p>
        </div>
      </section>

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
                Create demo statement
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Guest Demo Mode – Sample billing simulation only. No real payments are processed.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
              aria-label="Close invoice form"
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
              <span className="text-xs font-medium text-slate-700">Due date</span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700">Insurance adjustment ($)</span>
              <input
                type="number"
                min="0"
                step="1"
                value={insuranceAdjustment}
                onChange={(e) => setInsuranceAdjustment(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono tabular-nums focus:outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600"
              />
            </label>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Service line items</span>
              <button
                type="button"
                onClick={handleAddLineItem}
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-900 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add service</span>
              </button>
            </div>

            {draftItems.map((item, idx) => (
              <div
                key={`${item.code}-${idx}`}
                className="grid grid-cols-12 gap-2 items-center"
              >
                <select
                  value={item.code}
                  onChange={(e) => handleServiceChange(idx, e.target.value)}
                  className="col-span-8 sm:col-span-7 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-teal-600"
                >
                  {DEMO_SERVICE_CODES.map((svc) => (
                    <option key={svc.code} value={svc.code}>
                      {svc.code} — {svc.description} (${svc.unitPrice})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  max="10"
                  aria-label="Quantity"
                  value={item.quantity}
                  onChange={(e) =>
                    setDraftItems((prev) =>
                      prev.map((row, i) =>
                        i === idx
                          ? { ...row, quantity: Math.max(1, Number(e.target.value) || 1) }
                          : row
                      )
                    )
                  }
                  className="col-span-2 px-2 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 font-mono tabular-nums text-right focus:outline-none focus:border-teal-600"
                />
                <div className="col-span-2 sm:col-span-2 text-right font-mono text-sm text-slate-700 tabular-nums">
                  {formatCurrency(item.quantity * item.unitPrice)}
                </div>
                {draftItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraftItems((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="hidden sm:flex col-span-1 justify-end p-1.5 text-slate-400 hover:text-red-700 cursor-pointer"
                    aria-label="Remove line item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <div className="text-sm text-slate-600 flex flex-wrap gap-x-4 gap-y-1 font-mono tabular-nums">
              <span>Subtotal: {formatCurrency(draftSubtotal)}</span>
              <span>Adjustment: -{formatCurrency(parsedAdjustment)}</span>
              <span className="font-semibold text-slate-900">
                Balance due: {formatCurrency(draftBalance)}
              </span>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-auto">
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
                Issue invoice
              </button>
            </div>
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
            placeholder="Search invoice number, patient, or plan..."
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

      {/* Invoices Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredInvoices.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-600">
              No demo invoices match your current filter.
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
                  <th className="py-3 pl-5 pr-3">Statement</th>
                  <th className="py-3 px-3">Patient</th>
                  <th className="py-3 px-3 hidden md:table-cell">Due date</th>
                  <th className="py-3 px-3 text-right">Balance due</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredInvoices.map((inv) => {
                  const balance = calculateInvoiceBalance(inv);
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvoice(inv)}
                      className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-medium text-slate-900">{inv.patientName}</div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate max-w-[220px]">
                          {inv.insuranceProvider}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 hidden md:table-cell font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {inv.dueDate}
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(balance)}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className={`text-xs font-medium ${STATUS_COLORS[inv.status]}`}>
                          {inv.status}
                        </span>
                      </td>
                      <td
                        className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          {inv.status !== 'Paid' && (
                            <button
                              type="button"
                              onClick={() => onMarkPaid(inv.id)}
                              className="px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer"
                            >
                              Mark paid
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteInvoice(inv.id);
                              if (selectedInvoice?.id === inv.id) setSelectedInvoice(null);
                            }}
                            title="Delete demo invoice"
                            className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoice statement slide-over drawer */}
      {selectedInvoice && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/25"
          onClick={() => setSelectedInvoice(null)}
        >
          <aside
            role="dialog"
            aria-label="Invoice statement details"
            className="w-full max-w-md bg-white h-full border-l border-slate-200 p-6 overflow-y-auto flex flex-col justify-between gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="font-mono text-xs text-slate-500 tabular-nums">
                    {selectedInvoice.invoiceNumber} · Issued {selectedInvoice.issueDate}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-slate-900 mt-1">
                    {selectedInvoice.patientName}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedInvoice.insuranceProvider}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                  aria-label="Close statement"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-medium text-slate-500">Itemized services</h3>
                <div className="divide-y divide-slate-100 border-y border-slate-200">
                  {selectedInvoice.items.map((item) => (
                    <div key={item.id} className="py-3 flex items-start justify-between gap-4 text-sm">
                      <div>
                        <p className="text-slate-900">{item.description}</p>
                        <p className="text-xs font-mono text-slate-500 tabular-nums mt-0.5">
                          Code {item.code} · Qty {item.quantity} × {formatCurrency(item.unitPrice)}
                        </p>
                      </div>
                      <p className="font-mono text-slate-900 tabular-nums shrink-0">
                        {formatCurrency(item.quantity * item.unitPrice)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <dl className="space-y-2 text-sm font-mono tabular-nums">
                <div className="flex justify-between text-slate-600">
                  <dt className="font-sans">Subtotal</dt>
                  <dd>{formatCurrency(calculateInvoiceSubtotal(selectedInvoice))}</dd>
                </div>
                <div className="flex justify-between text-slate-600">
                  <dt className="font-sans">Insurance adjustment</dt>
                  <dd>-{formatCurrency(selectedInvoice.insuranceAdjustment)}</dd>
                </div>
                <div className="flex justify-between text-base font-semibold text-slate-900 pt-2 border-t border-slate-200">
                  <dt className="font-sans">Patient balance</dt>
                  <dd>{formatCurrency(calculateInvoiceBalance(selectedInvoice))}</dd>
                </div>
                <div className="flex justify-between text-xs pt-1">
                  <dt className="font-sans text-slate-500">Status</dt>
                  <dd className={`font-sans font-medium ${STATUS_COLORS[selectedInvoice.status]}`}>
                    {selectedInvoice.status}
                    {selectedInvoice.paidAt ? ` (${selectedInvoice.paidAt})` : ''}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
              {selectedInvoice.status !== 'Paid' && (
                <button
                  type="button"
                  onClick={() => {
                    onMarkPaid(selectedInvoice.id);
                    setSelectedInvoice({
                      ...selectedInvoice,
                      status: 'Paid',
                      paidAt: new Date().toISOString().slice(0, 10),
                    });
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Record demo payment</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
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
