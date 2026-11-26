import React, { useState } from 'react';
import { X, Award, Printer, Search, CheckCircle2, XCircle } from 'lucide-react';
import type { Certificate } from '../types';

interface CertificateModalProps {
  certificate: Certificate | null;
  allCertificates: Certificate[];
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  certificate,
  allCertificates,
  onClose,
}) => {
  const [lookupCode, setLookupCode] = useState(certificate?.verificationCode || '');
  const [checkedCert, setCheckedCert] = useState<Certificate | null | 'not_found'>(
    certificate || null
  );

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupCode.trim().toUpperCase();
    if (!cleaned) return;
    const match = allCertificates.find(
      (c) => c.verificationCode.toUpperCase() === cleaned
    );
    setCheckedCert(match || 'not_found');
  };

  const activeCert = checkedCert && checkedCert !== 'not_found' ? checkedCert : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Certificate Verification and Viewer"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--brand-accent-ink)]" />
            <h3 className="text-lg font-semibold text-[var(--brand-primary-ink)] font-display">
              Certificate Viewer & Verification
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate viewer"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Verification Search Bar */}
          <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value)}
                placeholder="Enter verification code (e.g. GUR-102938)"
                className="w-full pl-9 pr-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              Verify Code
            </button>
          </form>

          {checkedCert === 'not_found' && (
            <div className="p-4 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-800 dark:text-red-200 flex items-center gap-2">
              <XCircle className="w-4 h-4 shrink-0" />
              No certificate matched code &ldquo;{lookupCode}&rdquo; in your accessible records.
            </div>
          )}

          {activeCert && (
            <div className="space-y-4">
              <div className="p-8 bg-slate-50 dark:bg-slate-950 border-2 border-[var(--brand-primary)] rounded-xl text-center space-y-4 print:border-black print:bg-white">
                <div className="text-xs font-semibold text-[var(--brand-accent-ink)] tracking-wide">
                  Gurukul Academic Council · Verified Credential
                </div>
                <h4 className="text-2xl sm:text-3xl font-bold text-[var(--brand-primary-ink)] font-display">
                  Certificate of Holistic Mastery
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  This certifies that
                </p>
                <div className="text-2xl font-semibold text-slate-900 dark:text-white font-display">
                  {activeCert.recipientName}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  has successfully completed requirements for
                </p>
                <div className="text-lg font-semibold text-[var(--brand-primary-ink)]">
                  {activeCert.courseTitle}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Domain: {activeCert.categoryName} · Issued by {activeCert.issuedBy}
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  <span>Date: {activeCert.issueDate}</span>
                  <span>Code: {activeCert.verificationCode}</span>
                  <span className="inline-flex items-center gap-1 font-sans font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Status: {activeCert.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
