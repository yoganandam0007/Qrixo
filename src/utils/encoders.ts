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
} from '../types/qr';

export interface EncodeResult {
  encoded: string;
  isValid: boolean;
  errors: Record<string, string>;
}

// 1. URL Encoder
export function encodeUrl(data: UrlQRData): EncodeResult {
  const errors: Record<string, string> = {};
  let url = (data.url || '').trim();

  if (!url) {
    errors.url = 'URL is required';
    return { encoded: '', isValid: false, errors };
  }

  if (!/^https?:\/\//i.test(url) && !url.startsWith('//')) {
    url = `https://${url}`;
  }

  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes('.')) {
      errors.url = 'Please enter a valid domain (e.g., example.com)';
    }
  } catch {
    errors.url = 'Invalid URL format';
  }

  return {
    encoded: url,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 2. Plain Text Encoder
export function encodeText(data: TextQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const text = (data.text || '').trim();

  if (!text) {
    errors.text = 'Text content cannot be empty';
  }

  return {
    encoded: text,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 3. Wi-Fi Encoder
function escapeWifiString(str: string): string {
  return str.replace(/([\\;,":])/g, '\\$1');
}

export function encodeWifi(data: WifiQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const ssid = (data.ssid || '').trim();

  if (!ssid) {
    errors.ssid = 'Network name (SSID) is required';
  }

  if (data.encryption !== 'nopass' && (!data.password || data.password.length < 1)) {
    errors.password = 'Password is required for encrypted networks';
  }

  const escapedSsid = escapeWifiString(ssid);
  const escapedPass = data.password ? escapeWifiString(data.password) : '';
  const hidden = data.hidden ? 'true' : 'false';

  const encoded = `WIFI:T:${data.encryption};S:${escapedSsid};${data.encryption !== 'nopass' ? `P:${escapedPass};` : ''}H:${hidden};;`;

  return {
    encoded,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 4. Email Encoder
export function encodeEmail(data: EmailQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const email = (data.email || '').trim();

  if (!email) {
    errors.email = 'Email address is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address';
  }

  const params = new URLSearchParams();
  if (data.subject?.trim()) params.append('subject', data.subject.trim());
  if (data.body?.trim()) params.append('body', data.body.trim());

  const queryString = params.toString();
  const encoded = `mailto:${email}${queryString ? `?${queryString}` : ''}`;

  return {
    encoded,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 5. Phone Encoder
export function encodePhone(data: PhoneQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const phone = (data.phone || '').trim();

  if (!phone) {
    errors.phone = 'Phone number is required';
  } else if (!/^[\d+\-() ]{4,20}$/.test(phone)) {
    errors.phone = 'Please enter a valid phone number';
  }

  const cleanedPhone = phone.replace(/[^\d+]/g, '');
  const encoded = `tel:${cleanedPhone || phone}`;

  return {
    encoded,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 6. SMS Encoder
export function encodeSms(data: SmsQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const phone = (data.phone || '').trim();

  if (!phone) {
    errors.phone = 'Recipient phone number is required';
  }

  const cleanedPhone = phone.replace(/[^\d+]/g, '');
  const encoded = `smsto:${cleanedPhone}:${data.message || ''}`;

  return {
    encoded,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 7. vCard 3.0 Contact Encoder
function escapeVCardValue(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function encodeVCard(data: VCardQRData): EncodeResult {
  const errors: Record<string, string> = {};

  if (!data.firstName?.trim() && !data.lastName?.trim() && !data.organization?.trim()) {
    errors.firstName = 'Name or Organization is required';
  }

  if (data.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = 'Invalid email address';
  }

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCardValue(data.lastName || '')};${escapeVCardValue(data.firstName || '')};;;`,
    `FN:${escapeVCardValue(`${data.firstName || ''} ${data.lastName || ''}`.trim() || data.organization || 'Contact')}`,
  ];

  if (data.organization?.trim()) {
    lines.push(`ORG:${escapeVCardValue(data.organization.trim())}`);
  }
  if (data.jobTitle?.trim()) {
    lines.push(`TITLE:${escapeVCardValue(data.jobTitle.trim())}`);
  }
  if (data.phone?.trim()) {
    lines.push(`TEL;TYPE=CELL,VOICE:${escapeVCardValue(data.phone.trim())}`);
  }
  if (data.email?.trim()) {
    lines.push(`EMAIL;TYPE=INTERNET:${escapeVCardValue(data.email.trim())}`);
  }
  if (data.url?.trim()) {
    let website = data.url.trim();
    if (!/^https?:\/\//i.test(website)) website = `https://${website}`;
    lines.push(`URL:${escapeVCardValue(website)}`);
  }
  if (data.street?.trim() || data.city?.trim() || data.state?.trim() || data.zip?.trim() || data.country?.trim()) {
    lines.push(
      `ADR;TYPE=WORK:;;${escapeVCardValue(data.street || '')};${escapeVCardValue(data.city || '')};${escapeVCardValue(data.state || '')};${escapeVCardValue(data.zip || '')};${escapeVCardValue(data.country || '')}`
    );
  }

  lines.push('END:VCARD');

  return {
    encoded: lines.join('\n'),
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 8. WhatsApp Encoder
export function encodeWhatsApp(data: WhatsAppQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const phone = (data.phone || '').trim();

  if (!phone) {
    errors.phone = 'Phone number with country code is required';
  }

  const cleanedPhone = phone.replace(/[^\d]/g, '');
  if (cleanedPhone.length < 7) {
    errors.phone = 'Please provide full phone number including country code (e.g., 919876543210)';
  }

  const textParam = data.message?.trim() ? `?text=${encodeURIComponent(data.message.trim())}` : '';
  const encoded = `https://wa.me/${cleanedPhone}${textParam}`;

  return {
    encoded,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 9. Location Encoder
export function encodeLocation(data: LocationQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const lat = Number(data.latitude);
  const lng = Number(data.longitude);

  if (isNaN(lat) || lat < -90 || lat > 90) {
    errors.latitude = 'Valid latitude between -90 and 90 is required';
  }
  if (isNaN(lng) || lng < -180 || lng > 180) {
    errors.longitude = 'Valid longitude between -180 and 180 is required';
  }

  const encoded = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return {
    encoded,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 10. Event (iCalendar VEVENT) Encoder
function formatICSDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

export function encodeEvent(data: EventQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const title = (data.title || '').trim();

  if (!title) {
    errors.title = 'Event title is required';
  }

  if (!data.startDateTime) {
    errors.startDateTime = 'Start date & time is required';
  }
  if (!data.endDateTime) {
    errors.endDateTime = 'End date & time is required';
  }

  const startFormatted = formatICSDate(data.startDateTime);
  const endFormatted = formatICSDate(data.endDateTime);

  if (data.startDateTime && !startFormatted) {
    errors.startDateTime = 'Invalid start date format';
  }
  if (data.endDateTime && !endFormatted) {
    errors.endDateTime = 'Invalid end date format';
  }

  if (startFormatted && endFormatted && new Date(data.startDateTime) > new Date(data.endDateTime)) {
    errors.endDateTime = 'End date must be after start date';
  }

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Qrixo//QR Studio//EN',
    'BEGIN:VEVENT',
    `SUMMARY:${escapeVCardValue(title)}`,
  ];

  if (startFormatted) lines.push(`DTSTART:${startFormatted}`);
  if (endFormatted) lines.push(`DTEND:${endFormatted}`);
  if (data.location?.trim()) lines.push(`LOCATION:${escapeVCardValue(data.location.trim())}`);
  if (data.description?.trim()) lines.push(`DESCRIPTION:${escapeVCardValue(data.description.trim())}`);

  lines.push('END:VEVENT');
  lines.push('END:VCALENDAR');

  return {
    encoded: lines.join('\n'),
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 11. App Download URL Encoder
export function encodeApp(data: AppQRData): EncodeResult {
  const errors: Record<string, string> = {};
  let targetUrl = '';

  if (data.platform === 'ios') {
    targetUrl = data.iosUrl?.trim() || data.url?.trim() || '';
    if (!targetUrl) errors.iosUrl = 'iOS App Store URL is required';
  } else if (data.platform === 'android') {
    targetUrl = data.androidUrl?.trim() || data.url?.trim() || '';
    if (!targetUrl) errors.androidUrl = 'Google Play Store URL is required';
  } else {
    targetUrl = data.url?.trim() || '';
    if (!targetUrl) errors.url = 'Main App URL or landing page is required';
  }

  if (targetUrl && !/^https?:\/\//i.test(targetUrl)) {
    targetUrl = `https://${targetUrl}`;
  }

  return {
    encoded: targetUrl,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// 12. UPI Payment URI Encoder
export function encodeUpi(data: UpiQRData): EncodeResult {
  const errors: Record<string, string> = {};
  const pa = (data.pa || '').trim();
  const pn = (data.pn || '').trim();

  if (!pa) {
    errors.pa = 'Payee UPI ID (VPA) is required (e.g. name@bank)';
  } else if (!/^[\w.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(pa)) {
    errors.pa = 'Please enter a valid UPI ID (e.g., merchant@okhdfcbank)';
  }

  if (!pn) {
    errors.pn = 'Payee Name is required';
  }

  if (data.am && (isNaN(Number(data.am)) || Number(data.am) <= 0)) {
    errors.am = 'Amount must be a positive number';
  }

  const params = new URLSearchParams();
  params.append('pa', pa);
  params.append('pn', pn);
  if (data.am && Number(data.am) > 0) {
    params.append('am', Number(data.am).toFixed(2));
  }
  params.append('cu', data.cu || 'INR');
  if (data.tn?.trim()) {
    params.append('tn', data.tn.trim());
  }

  const encoded = `upi://pay?${params.toString()}`;

  return {
    encoded,
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// Master Dispatcher
export function encodeQRData<T extends QRType>(type: T, data: QRDataMap[T]): EncodeResult {
  switch (type) {
    case 'url':
      return encodeUrl(data as UrlQRData);
    case 'text':
      return encodeText(data as TextQRData);
    case 'wifi':
      return encodeWifi(data as WifiQRData);
    case 'email':
      return encodeEmail(data as EmailQRData);
    case 'phone':
      return encodePhone(data as PhoneQRData);
    case 'sms':
      return encodeSms(data as SmsQRData);
    case 'vcard':
      return encodeVCard(data as VCardQRData);
    case 'whatsapp':
      return encodeWhatsApp(data as WhatsAppQRData);
    case 'location':
      return encodeLocation(data as LocationQRData);
    case 'event':
      return encodeEvent(data as EventQRData);
    case 'app':
      return encodeApp(data as AppQRData);
    case 'upi':
      return encodeUpi(data as UpiQRData);
    default:
      return { encoded: '', isValid: false, errors: { general: 'Unsupported QR type' } };
  }
}
