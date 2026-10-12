import React from 'react';
import type {
  QRType,
  QRDataMap,
  UrlQRData,
  TextQRData,
  WifiQRData,
  EmailQRData,
  PhoneQRData,
  SmsQRData,
  VCardQRData,
  WhatsAppQRData,
  LocationQRData,
  EventQRData,
  AppQRData,
  UpiQRData,
} from '../../types/qr';
import {
  Globe,
  AlertCircle,
} from 'lucide-react';

interface QRTypeFormsProps {
  type: QRType;
  data: QRDataMap[QRType];
  errors: Record<string, string>;
  onChange: (updatedData: any) => void;
}

export const QRTypeForms: React.FC<QRTypeFormsProps> = ({
  type,
  data,
  errors,
  onChange,
}) => {
  const updateField = (field: string, value: any) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  switch (type) {
    case 'url': {
      const urlData = data as UrlQRData;
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Website or Landing Page URL <span className="text-google-error">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={urlData.url || ''}
                onChange={(e) => updateField('url', e.target.value)}
                placeholder="https://example.com/page"
                className={`w-full px-3.5 py-2.5 rounded-xl border ${
                  errors.url
                    ? 'border-google-error focus:ring-google-error'
                    : 'border-google-border dark:border-google-dark-border focus:border-google-blue'
                } bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none transition-colors`}
              />
              <Globe className="w-4 h-4 text-google-secondary absolute right-3.5 top-3 pointer-events-none opacity-60" />
            </div>
            {errors.url ? (
              <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.url}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-google-secondary dark:text-google-dark-secondary">
                Scanners will automatically open this link in the browser.
              </p>
            )}
          </div>
        </div>
      );
    }

    case 'text': {
      const textData = data as TextQRData;
      return (
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text">
                Plain Text Content <span className="text-google-error">*</span>
              </label>
              <span className="text-[11px] text-google-secondary dark:text-google-dark-secondary">
                {(textData.text || '').length} characters
              </span>
            </div>
            <textarea
              rows={5}
              value={textData.text || ''}
              onChange={(e) => updateField('text', e.target.value)}
              placeholder="Enter text, notes, serial number, or instructions..."
              className={`w-full px-3.5 py-2.5 rounded-xl border ${
                errors.text
                  ? 'border-google-error'
                  : 'border-google-border dark:border-google-dark-border focus:border-google-blue'
              } bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none transition-colors`}
            />
            {errors.text && (
              <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.text}
              </p>
            )}
          </div>
        </div>
      );
    }

    case 'wifi': {
      const wifiData = data as WifiQRData;
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Network Name (SSID) <span className="text-google-error">*</span>
            </label>
            <input
              type="text"
              value={wifiData.ssid || ''}
              onChange={(e) => updateField('ssid', e.target.value)}
              placeholder="e.g. Studio_WiFi_5G"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
            {errors.ssid && (
              <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.ssid}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Encryption Type
              </label>
              <select
                value={wifiData.encryption || 'WPA'}
                onChange={(e) => updateField('encryption', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
              >
                <option value="WPA">WPA / WPA2 / WPA3 (Standard)</option>
                <option value="WEP">WEP (Legacy)</option>
                <option value="nopass">None (Open Network)</option>
              </select>
            </div>

            {wifiData.encryption !== 'nopass' && (
              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  Wi-Fi Password <span className="text-google-error">*</span>
                </label>
                <input
                  type="text"
                  value={wifiData.password || ''}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder="Network password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
                />
                {errors.password && (
                  <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.password}
                  </p>
                )}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={!!wifiData.hidden}
              onChange={(e) => updateField('hidden', e.target.checked)}
              className="w-4 h-4 rounded text-google-blue border-google-border"
            />
            <span className="text-xs text-google-text dark:text-google-dark-text">
              Hidden Network (SSID is not broadcasted)
            </span>
          </label>
        </div>
      );
    }

    case 'email': {
      const emailData = data as EmailQRData;
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Recipient Email <span className="text-google-error">*</span>
            </label>
            <input
              type="email"
              value={emailData.email || ''}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="contact@company.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Subject Line (Optional)
            </label>
            <input
              type="text"
              value={emailData.subject || ''}
              onChange={(e) => updateField('subject', e.target.value)}
              placeholder="e.g. Partnership Inquiry"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Pre-filled Message Body (Optional)
            </label>
            <textarea
              rows={3}
              value={emailData.body || ''}
              onChange={(e) => updateField('body', e.target.value)}
              placeholder="Hello, I saw your QR code and would like to..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
          </div>
        </div>
      );
    }

    case 'phone': {
      const phoneData = data as PhoneQRData;
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Phone Number <span className="text-google-error">*</span>
            </label>
            <input
              type="tel"
              value={phoneData.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="+1 555-019-2831"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
            {errors.phone ? (
              <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.phone}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-google-secondary dark:text-google-dark-secondary">
                Scanning this QR triggers the phone dialer directly.
              </p>
            )}
          </div>
        </div>
      );
    }

    case 'sms': {
      const smsData = data as SmsQRData;
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Phone Number <span className="text-google-error">*</span>
            </label>
            <input
              type="tel"
              value={smsData.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="+1 555-019-2831"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
            {errors.phone && (
              <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.phone}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Default SMS Message
            </label>
            <textarea
              rows={3}
              value={smsData.message || ''}
              onChange={(e) => updateField('message', e.target.value)}
              placeholder="Hi, I would like to reserve a table..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
          </div>
        </div>
      );
    }

    case 'vcard': {
      const vcard = data as VCardQRData;
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
                First Name
              </label>
              <input
                type="text"
                value={vcard.firstName || ''}
                onChange={(e) => updateField('firstName', e.target.value)}
                placeholder="Jane"
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
                Last Name
              </label>
              <input
                type="text"
                value={vcard.lastName || ''}
                onChange={(e) => updateField('lastName', e.target.value)}
                placeholder="Doe"
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
                Organization
              </label>
              <input
                type="text"
                value={vcard.organization || ''}
                onChange={(e) => updateField('organization', e.target.value)}
                placeholder="Acme Corp"
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
                Job Title
              </label>
              <input
                type="text"
                value={vcard.jobTitle || ''}
                onChange={(e) => updateField('jobTitle', e.target.value)}
                placeholder="Design Lead"
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
                Mobile Phone
              </label>
              <input
                type="tel"
                value={vcard.phone || ''}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+1 555-0100"
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
                Work Email
              </label>
              <input
                type="email"
                value={vcard.email || ''}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="jane@acme.com"
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
              Website
            </label>
            <input
              type="text"
              value={vcard.url || ''}
              onChange={(e) => updateField('url', e.target.value)}
              placeholder="https://janedoe.com"
              className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-google-text dark:text-google-dark-text mb-1">
                City
              </label>
              <input
                type="text"
                value={vcard.city || ''}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="New York"
                className="w-full px-2.5 py-1.5 rounded-lg border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-google-text dark:text-google-dark-text mb-1">
                State
              </label>
              <input
                type="text"
                value={vcard.state || ''}
                onChange={(e) => updateField('state', e.target.value)}
                placeholder="NY"
                className="w-full px-2.5 py-1.5 rounded-lg border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-google-text dark:text-google-dark-text mb-1">
                Country
              </label>
              <input
                type="text"
                value={vcard.country || ''}
                onChange={(e) => updateField('country', e.target.value)}
                placeholder="USA"
                className="w-full px-2.5 py-1.5 rounded-lg border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none"
              />
            </div>
          </div>
        </div>
      );
    }

    case 'whatsapp': {
      const waData = data as WhatsAppQRData;
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              WhatsApp Phone Number with Country Code <span className="text-google-error">*</span>
            </label>
            <input
              type="tel"
              value={waData.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="e.g. 15550192831 or 919876543210"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
            {errors.phone ? (
              <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.phone}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-google-secondary dark:text-google-dark-secondary">
                Include country code digits without spaces or leading + signs.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Pre-filled Message (Optional)
            </label>
            <textarea
              rows={3}
              value={waData.message || ''}
              onChange={(e) => updateField('message', e.target.value)}
              placeholder="Hi, I would like more information on your services..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
          </div>
        </div>
      );
    }

    case 'location': {
      const locData = data as LocationQRData;
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Latitude <span className="text-google-error">*</span>
              </label>
              <input
                type="number"
                step="any"
                value={locData.latitude ?? ''}
                onChange={(e) => updateField('latitude', e.target.value)}
                placeholder="37.7749"
                className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
              />
              {errors.latitude && (
                <p className="mt-1 text-xs text-google-error">{errors.latitude}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Longitude <span className="text-google-error">*</span>
              </label>
              <input
                type="number"
                step="any"
                value={locData.longitude ?? ''}
                onChange={(e) => updateField('longitude', e.target.value)}
                placeholder="-122.4194"
                className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
              />
              {errors.longitude && (
                <p className="mt-1 text-xs text-google-error">{errors.longitude}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Location Label / Place Name
            </label>
            <input
              type="text"
              value={locData.label || ''}
              onChange={(e) => updateField('label', e.target.value)}
              placeholder="e.g. Headquarters Entrance"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
          </div>

          <div className="pt-1">
            <span className="text-xs text-google-secondary dark:text-google-dark-secondary block mb-2">
              Popular City Coordinates:
            </span>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                { name: 'San Francisco', lat: 37.7749, lng: -122.4194 },
                { name: 'New York', lat: 40.7128, lng: -74.006 },
                { name: 'London', lat: 51.5074, lng: -0.1278 },
                { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
                { name: 'Tokyo', lat: 35.6762, lng: 139.6503 },
              ].map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => {
                    onChange({
                      ...locData,
                      latitude: city.lat,
                      longitude: city.lng,
                      label: city.name,
                    });
                  }}
                  className="px-2.5 py-1 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors text-xs"
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    case 'event': {
      const evt = data as EventQRData;
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
              Event Title <span className="text-google-error">*</span>
            </label>
            <input
              type="text"
              value={evt.title || ''}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="Product Launch 2026"
              className="w-full px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-sm focus:outline-none focus:border-google-blue"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-google-error">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
                Start Date & Time <span className="text-google-error">*</span>
              </label>
              <input
                type="datetime-local"
                value={evt.startDateTime ? evt.startDateTime.substring(0, 16) : ''}
                onChange={(e) => updateField('startDateTime', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
              {errors.startDateTime && (
                <p className="mt-1 text-xs text-google-error">{errors.startDateTime}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
                End Date & Time <span className="text-google-error">*</span>
              </label>
              <input
                type="datetime-local"
                value={evt.endDateTime ? evt.endDateTime.substring(0, 16) : ''}
                onChange={(e) => updateField('endDateTime', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
              {errors.endDateTime && (
                <p className="mt-1 text-xs text-google-error">{errors.endDateTime}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
              Venue / Location
            </label>
            <input
              type="text"
              value={evt.location || ''}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="Convention Hall B, Main Street"
              className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1">
              Event Description / Agenda
            </label>
            <textarea
              rows={2}
              value={evt.description || ''}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Keynote speech, live demonstration, networking drinks..."
              className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
            />
          </div>
        </div>
      );
    }

    case 'app': {
      const appData = data as AppQRData;
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
              Primary App Link or Landing Page <span className="text-google-error">*</span>
            </label>
            <input
              type="text"
              value={appData.url || ''}
              onChange={(e) => updateField('url', e.target.value)}
              placeholder="https://yourapp.com/download"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
            />
            {errors.url && (
              <p className="mt-1.5 text-xs text-google-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.url}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Apple App Store URL (Optional)
              </label>
              <input
                type="text"
                value={appData.iosUrl || ''}
                onChange={(e) => updateField('iosUrl', e.target.value)}
                placeholder="https://apps.apple.com/app/id..."
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Google Play Store URL (Optional)
              </label>
              <input
                type="text"
                value={appData.androidUrl || ''}
                onChange={(e) => updateField('androidUrl', e.target.value)}
                placeholder="https://play.google.com/store/apps/..."
                className="w-full px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue"
              />
            </div>
          </div>
        </div>
      );
    }

    case 'upi': {
      const upiData = data as UpiQRData;
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Payee UPI ID (VPA) <span className="text-google-error">*</span>
              </label>
              <input
                type="text"
                value={upiData.pa || ''}
                onChange={(e) => updateField('pa', e.target.value)}
                placeholder="merchant@okhdfcbank"
                className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
              />
              {errors.pa ? (
                <p className="mt-1 text-xs text-google-error">{errors.pa}</p>
              ) : (
                <p className="mt-1 text-[11px] text-google-secondary">
                  e.g. name@paytm, user@oksbi, shop@ybl
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Payee / Business Name <span className="text-google-error">*</span>
              </label>
              <input
                type="text"
                value={upiData.pn || ''}
                onChange={(e) => updateField('pn', e.target.value)}
                placeholder="Fresh Bakery & Cafe"
                className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
              />
              {errors.pn && (
                <p className="mt-1 text-xs text-google-error">{errors.pn}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Exact Amount (INR, Optional)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-sm font-semibold text-google-secondary">
                  ₹
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={upiData.am || ''}
                  onChange={(e) => updateField('am', e.target.value)}
                  placeholder="0.00 (Leave empty for customer choice)"
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
                />
              </div>
              {errors.am && (
                <p className="mt-1 text-xs text-google-error">{errors.am}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                Transaction Note / Reference
              </label>
              <input
                type="text"
                value={upiData.tn || ''}
                onChange={(e) => updateField('tn', e.target.value)}
                placeholder="Bill #1049"
                className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text text-sm focus:outline-none focus:border-google-blue"
              />
            </div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};
