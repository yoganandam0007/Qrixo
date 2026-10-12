import React from 'react';
import { FileText, ShieldAlert } from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <div className="pb-6 mb-6 border-b border-google-border dark:border-google-dark-border">
        <h1 className="text-xl sm:text-2xl font-bold text-google-text dark:text-google-dark-text tracking-tight flex items-center gap-2">
          <FileText className="w-5 h-5 text-google-blue" />
          Terms of Service
        </h1>
        <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-1">
          Effective Date: October 2026 &bull; Responsible usage of QR code generation and redirection services.
        </p>
      </div>

      <div className="space-y-6 text-xs text-google-secondary dark:text-google-dark-secondary leading-relaxed bg-white dark:bg-google-dark-surface p-6 sm:p-8 rounded-2xl border border-google-border dark:border-google-dark-border shadow-sm">
        <section>
          <h2 className="text-sm font-bold text-google-text dark:text-google-dark-text mb-2">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using Qrixo, you agree to comply with and be bound by these Terms of Service. If you disagree with any portion of these terms, please discontinue use immediately.
          </p>
        </section>

        <section>
          <h2 className="text-sm font-bold text-google-text dark:text-google-dark-text mb-2 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-google-error" />
            2. Acceptable Use and Security Prohibitions
          </h2>
          <p className="mb-2">
            Qrixo prohibits the generation of QR codes or dynamic redirection links that facilitate:
          </p>
          <ul className="space-y-1 list-disc pl-5">
            <li>Phishing, credential harvesting, malware downloads, or drive-by exploits.</li>
            <li>Fraudulent or misleading payment requests impersonating banks or authorized entities.</li>
            <li>Harassment, illegal material, or unlawful consumer deception.</li>
          </ul>
          <p className="mt-2">
            Dynamic links detected violating these policies are suspended immediately and without prior notice.
          </p>
        </section>

        <section>
          <h2 className="text-sm font-bold text-google-text dark:text-google-dark-text mb-2">
            3. Disclaimer of Warranties & Print Verification
          </h2>
          <p>
            While Qrixo applies ISO-standard QR algorithms, real-world scanability depends on environmental variables including camera hardware quality, print materials, lighting, contrast, and physical quiet zones. <strong>You are solely responsible for testing printed QR codes prior to commercial distribution.</strong>
          </p>
        </section>

        <section>
          <h2 className="text-sm font-bold text-google-text dark:text-google-dark-text mb-2">
            4. Limitation of Liability
          </h2>
          <p>
            Qrixo and its operators shall not be liable for any indirect, incidental, or consequential damages resulting from defective print runs, destination URL changes, or network downtime.
          </p>
        </section>
      </div>
    </div>
  );
};
