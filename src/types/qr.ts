export type QRType =
  | 'url'
  | 'text'
  | 'wifi'
  | 'email'
  | 'phone'
  | 'sms'
  | 'vcard'
  | 'whatsapp'
  | 'location'
  | 'event'
  | 'app'
  | 'upi';

export type DotType =
  | 'rounded'
  | 'dots'
  | 'classy'
  | 'classy-rounded'
  | 'square'
  | 'extra-rounded';

export type CornerSquareType = 'dot' | 'square' | 'extra-rounded';

export type CornerDotType = 'dot' | 'square';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface UrlQRData {
  url: string;
}

export interface TextQRData {
  text: string;
}

export interface WifiQRData {
  ssid: string;
  password?: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden?: boolean;
}

export interface EmailQRData {
  email: string;
  subject?: string;
  body?: string;
}

export interface PhoneQRData {
  phone: string;
}

export interface SmsQRData {
  phone: string;
  message?: string;
}

export interface VCardQRData {
  firstName: string;
  lastName: string;
  organization?: string;
  jobTitle?: string;
  phone?: string;
  email?: string;
  url?: string;
  street?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface WhatsAppQRData {
  phone: string;
  message?: string;
}

export interface LocationQRData {
  latitude: number | string;
  longitude: number | string;
  label?: string;
}

export interface EventQRData {
  title: string;
  startDateTime: string;
  endDateTime: string;
  location?: string;
  description?: string;
}

export interface AppQRData {
  platform: 'both' | 'ios' | 'android' | 'web';
  url: string;
  iosUrl?: string;
  androidUrl?: string;
}

export interface UpiQRData {
  pa: string; // Payee VPA / UPI ID (e.g. merchant@okhdfcbank)
  pn: string; // Payee Name
  am?: string; // Amount
  cu: string; // Currency (INR)
  tn?: string; // Note / Transaction note
}

export type QRDataMap = {
  url: UrlQRData;
  text: TextQRData;
  wifi: WifiQRData;
  email: EmailQRData;
  phone: PhoneQRData;
  sms: SmsQRData;
  vcard: VCardQRData;
  whatsapp: WhatsAppQRData;
  location: LocationQRData;
  event: EventQRData;
  app: AppQRData;
  upi: UpiQRData;
};

export type FrameStyle =
  | 'none'
  | 'bottom-banner'
  | 'top-banner'
  | 'polaroid'
  | 'pill-badge'
  | 'outline-tag';

export interface QRStyleConfig {
  foregroundColor: string;
  backgroundColor: string;
  transparentBackground: boolean;
  dotType: DotType;
  cornerSquareType: CornerSquareType;
  cornerDotType: CornerDotType;
  cornerSquareColor?: string;
  cornerDotColor?: string;
  errorCorrectionLevel: ErrorCorrectionLevel;
  margin: number;
  size: number;
  logoUrl?: string;
  logoSize: number; // 0.1 to 0.5
  logoMargin: number;
  logoBackground: boolean;
  frameStyle?: FrameStyle;
  frameText?: string;
  frameColor?: string;
  frameTextColor?: string;
}

export interface QRConfig<T extends QRType = QRType> {
  id: string;
  title: string;
  type: T;
  data: QRDataMap[T];
  style: QRStyleConfig;
  printLabels?: {
    title?: string;
    caption?: string;
    showFrame?: boolean;
  };
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
  folderId?: string | null;
  tags?: string[];
}
