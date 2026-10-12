import React from 'react';
import { ShieldCheck, Lock, EyeOff, Server } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <div className="pb-6 mb-6 border-b border-google-border dark:border-google-dark-border">
        <h1 className="text-xl sm:text-2xl font-bold text-google-text dark:text-google-dark-text tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-google-blue" />
          Privacy Policy
        </h1>
        <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-1">
          Effective Date: October 2026 &bull; Committed to zero client tracking for static QR generation.
        </p>
      </div>

      <div className="space-y-6 text-xs text-google-secondary dark:text-google-dark-secondary leading-relaxed bg-white dark:bg-google-dark-surface p-6 sm:p-8 rounded-2xl border border-google-border dark:border-google-dark-border shadow-sm">
        <section>
          <h2 className="text-sm font-bold text-google-text dark:text-google-dark-text mb-2 flex items-center gap-2">
            <Lock className="w-4 h-4 text-google-blue" />
            1. Client-Side Static QR Generation
          </h2>
          <p>
            When you create a standard static QR code (such as a URL, Wi-Fi configuration, vCard, or text message) on Qrixo, the entire generation process executes exclusively inside your local web browser. Your inputs, Wi-Fi credentials, contact names, and notes are never transmitted to, stored on, or inspected by Qrixo servers.
          </p>
        </section>

        <section>
          <h2 className="text-sm font-bold text-google-text dark:text-google-dark-text mb-2 flex items-center gap-2">
            <EyeOff className="w-4 h-4 text-google-blue" />
            2. Local Storage and Saved Codes
          </h2>
          <p>
            Unless you explicitly sign into an authenticated cloud workspace, your saved QR codes, folders, custom tags, and uploaded logos are stored strictly in your browser&apos;s LocalStorage API. You retain total sovereignty over this data and may clear it or export an encrypted JSON backup at any time through Settings.
          </p>
        </section>

        <section>
          <h2 className="text-sm font-bold text-google-text dark:text-google-dark-text mb-2 flex items-center gap-2">
            <Server className="w-4 h-4 text-google-blue" />
            3. Dynamic QR Telemetry & Analytics
          </h2>
          <p>
            For dynamic QR codes routed through Qrixo redirection endpoints, our system records non-personally identifiable diagnostic events strictly to provide campaign scan counts (such as device type, browser family, approximate territory, and timestamp). We do not collect or sell personal advertising profiles.
          </p>
        </section>

        <section>
          <h2 className="text-sm font-bold text-google-text dark:text-google-dark-text mb-2">
            4. Contact
          </h2>
          <p>
            If you have questions regarding data retention or security policies, contact the Qrixo engineering team at privacy@qrixo.app.
          </p>
        </section>
      </div>
    </div>
  );
};
