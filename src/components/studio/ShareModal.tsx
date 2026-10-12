import React, { useState } from 'react';
import QRCodeStyling from 'qr-code-styling';
import type { QRStyleConfig } from '../../types/qr';
import {
  X,
  Share2,
  Copy,
  Check,
  Send,
  Mail,
  Smartphone,
  ExternalLink,
  MessageCircle,
  Sparkles,
} from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  payload: string;
  style?: QRStyleConfig;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  title,
  payload,
  style,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [shareSuccess, setShareSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const effectiveTitle = title || 'Qrixo QR Code';
  const effectivePayload = payload.trim() || 'https://qrixo.app';
  const isUrl = /^https?:\/\//i.test(effectivePayload);
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  // Native Web Share Sheet
  const handleNativeShare = async () => {
    if (!canNativeShare) return;

    try {
      const shareData: ShareData = {
        title: effectiveTitle,
        text: `QR Code: ${effectiveTitle}\n${effectivePayload}`,
      };

      if (isUrl) {
        shareData.url = effectivePayload;
      }

      await navigator.share(shareData);
      setShareSuccess('Shared successfully!');
      setTimeout(() => setShareSuccess(null), 3000);
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Web Share failed:', err);
      }
    }
  };

  // Copy raw payload
  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(effectivePayload);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error('Failed to copy payload:', err);
    }
  };

  // Copy share message
  const handleCopyFormattedText = async () => {
    try {
      const textToCopy = `📌 ${effectiveTitle}\nScan or open: ${effectivePayload}\nGenerated with Qrixo QR Studio`;
      await navigator.clipboard.writeText(textToCopy);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  // Copy image to clipboard
  const handleCopyImage = async () => {
    if (!style) return;
    try {
      const instance = new QRCodeStyling({
        width: 512,
        height: 512,
        data: effectivePayload,
        image: style.logoUrl || undefined,
        margin: style.margin,
        dotsOptions: {
          type: style.dotType,
          color: style.foregroundColor,
        },
        cornersSquareOptions: {
          type: style.cornerSquareType,
          color: style.cornerSquareColor || style.foregroundColor,
        },
        cornersDotOptions: {
          type: style.cornerDotType,
          color: style.cornerDotColor || style.foregroundColor,
        },
        backgroundOptions: {
          color: style.transparentBackground ? 'transparent' : style.backgroundColor,
        },
      });

      const raw = await instance.getRawData('png');
      if (raw && window.ClipboardItem) {
        const item = new ClipboardItem({ 'image/png': raw });
        await navigator.clipboard.write([item]);
        setCopiedImage(true);
        setTimeout(() => setCopiedImage(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy image to clipboard:', err);
    }
  };

  // External share triggers
  const shareWhatsApp = () => {
    const text = encodeURIComponent(`*${effectiveTitle}*\n${effectivePayload}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const shareTelegram = () => {
    const url = encodeURIComponent(effectivePayload);
    const text = encodeURIComponent(effectiveTitle);
    window.open(`https://t.me/share/url?url=${url}&text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const shareEmail = () => {
    const subject = encodeURIComponent(`QR Code: ${effectiveTitle}`);
    const body = encodeURIComponent(
      `Hello,\n\nHere is the QR code payload for "${effectiveTitle}":\n\n${effectivePayload}\n\nGenerated with Qrixo (QR Studio).`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
  };

  const shareX = () => {
    const text = encodeURIComponent(`QR Code for ${effectiveTitle}:`);
    const shareUrl = encodeURIComponent(isUrl ? effectivePayload : 'https://qrixo.app');
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${shareUrl}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl max-w-md w-full border border-google-border dark:border-google-dark-border shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-google-border dark:border-google-dark-border">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-google-blue">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-google-text dark:text-google-dark-text leading-tight">
                Share QR Code
              </h2>
              <p className="text-xs text-google-secondary dark:text-google-dark-secondary">
                Send payload, links, or image directly
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-google-dark-hover text-google-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[80vh]">
          {/* Target Preview Box */}
          <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-google-dark-elevated border border-google-border dark:border-google-dark-border">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-google-secondary uppercase tracking-wider">
                Title
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-google-blue font-medium">
                {isUrl ? 'Web Link' : 'Payload'}
              </span>
            </div>
            <h3 className="font-semibold text-sm text-google-text dark:text-google-dark-text truncate">
              {effectiveTitle}
            </h3>
            <p className="text-xs text-google-secondary dark:text-google-dark-secondary font-mono mt-1 break-all line-clamp-2">
              {effectivePayload}
            </p>
          </div>

          {/* Native System Share (if mobile/supported) */}
          {canNativeShare && (
            <button
              onClick={handleNativeShare}
              type="button"
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white font-medium text-xs shadow-sm transition-colors"
            >
              <Smartphone className="w-4 h-4" />
              <span>Share via System Share Sheet</span>
            </button>
          )}

          {shareSuccess && (
            <div className="p-2.5 rounded-xl bg-google-success-light text-google-success text-xs text-center font-medium">
              {shareSuccess}
            </div>
          )}

          {/* Social Channels */}
          <div>
            <label className="block text-xs font-semibold text-google-secondary dark:text-google-dark-secondary mb-2.5">
              Quick Share Channels
            </label>
            <div className="grid grid-cols-4 gap-2 text-xs">
              <button
                type="button"
                onClick={shareWhatsApp}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 transition-colors group"
              >
                <MessageCircle className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-medium">WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={shareTelegram}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-sky-50 dark:hover:bg-sky-950/30 text-sky-600 dark:text-sky-400 transition-colors group"
              >
                <Send className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-medium">Telegram</span>
              </button>

              <button
                type="button"
                onClick={shareEmail}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-blue-50 dark:hover:bg-blue-950/30 text-google-blue dark:text-blue-400 transition-colors group"
              >
                <Mail className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-medium">Email</span>
              </button>

              <button
                type="button"
                onClick={shareX}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-gray-100 dark:hover:bg-google-dark-hover text-gray-800 dark:text-gray-200 transition-colors group"
              >
                <ExternalLink className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[11px] font-medium">X / Post</span>
              </button>
            </div>
          </div>

          {/* Quick Copy Toolbar */}
          <div className="space-y-2 pt-2 border-t border-google-border dark:border-google-dark-border">
            <label className="block text-xs font-semibold text-google-secondary dark:text-google-dark-secondary">
              Copy to Clipboard
            </label>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={effectivePayload}
                className="flex-1 px-3 py-2 text-xs rounded-xl border border-google-border dark:border-google-dark-border bg-gray-50 dark:bg-google-dark-elevated text-google-text dark:text-google-dark-text truncate font-mono focus:outline-none"
              />
              <button
                onClick={handleCopyPayload}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-google-dark-elevated hover:bg-gray-200 dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text text-xs font-medium transition-colors whitespace-nowrap"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-google-success" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <button
                onClick={handleCopyFormattedText}
                type="button"
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-gray-50 dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors"
              >
                {copiedText ? (
                  <Check className="w-3.5 h-3.5 text-google-success" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-google-blue" />
                )}
                <span>{copiedText ? 'Copied Message' : 'Copy Message'}</span>
              </button>

              {style && (
                <button
                  onClick={handleCopyImage}
                  type="button"
                  className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-gray-50 dark:hover:bg-google-dark-hover text-google-text dark:text-google-dark-text font-medium transition-colors"
                >
                  {copiedImage ? (
                    <Check className="w-3.5 h-3.5 text-google-success" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-google-secondary" />
                  )}
                  <span>{copiedImage ? 'Copied Image' : 'Copy Image'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 dark:bg-google-dark-elevated border-t border-google-border dark:border-google-dark-border flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-google-secondary hover:text-google-text dark:hover:text-google-dark-text transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
