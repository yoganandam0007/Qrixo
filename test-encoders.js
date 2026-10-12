import { encodeUrl, encodeText, encodeWifi, encodeEmail, encodePhone, encodeSms, encodeVCard, encodeWhatsApp, encodeLocation, encodeEvent, encodeApp, encodeUpi } from './src/utils/encoders.ts';
import { calculateContrastRatio } from './src/utils/contrast.ts';
import { evaluateScanability } from './src/utils/scanability.ts';

console.log('--- RUNNING QRIXO CORE UNIT TESTS ---');

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passed++;
  } else {
    console.error(`[FAIL] ${testName}`);
    failed++;
  }
}

// 1. URL Encoder
const urlRes = encodeUrl({ url: 'example.com/test' });
assert(urlRes.isValid && urlRes.encoded === 'https://example.com/test', 'URL encoder auto-prefixes https');

const emptyUrlRes = encodeUrl({ url: '' });
assert(!emptyUrlRes.isValid && !!emptyUrlRes.errors.url, 'URL encoder rejects empty URL');

// 2. Wi-Fi Encoder
const wifiRes = encodeWifi({ ssid: 'Cafe;Special\\Net', password: 'P@ss;word\\1', encryption: 'WPA', hidden: false });
assert(wifiRes.isValid && wifiRes.encoded === 'WIFI:T:WPA;S:Cafe\\;Special\\\\Net;P:P@ss\\;word\\\\1;H:false;;', 'Wi-Fi correctly escapes semicolons and backslashes');

// 3. Email Encoder
const emailRes = encodeEmail({ email: 'test@domain.com', subject: 'Hello World', body: 'Message content' });
assert(emailRes.isValid && emailRes.encoded.startsWith('mailto:test@domain.com?subject='), 'Email formats valid mailto URI with query params');

// 4. vCard 3.0 Contact Encoder
const vcardRes = encodeVCard({
  firstName: 'John',
  lastName: 'Smith',
  organization: 'Acme Corp',
  phone: '+1 555-0100',
  email: 'john@acme.com',
  url: 'https://acme.com'
});
assert(vcardRes.isValid && vcardRes.encoded.includes('BEGIN:VCARD') && vcardRes.encoded.includes('FN:John Smith') && vcardRes.encoded.includes('END:VCARD'), 'vCard 3.0 formats standard vCard envelope');

// 5. WhatsApp Encoder
const waRes = encodeWhatsApp({ phone: '+1 555-019-2831', message: 'Hi there!' });
assert(waRes.isValid && waRes.encoded.startsWith('https://wa.me/15550192831?text=Hi%20there!'), 'WhatsApp cleans phone number and encodes message');

// 6. UPI URI Encoder
const upiRes = encodeUpi({ pa: 'merchant@okhdfcbank', pn: 'Fresh Produce', am: '150.00', cu: 'INR', tn: 'Order 42' });
assert(upiRes.isValid && upiRes.encoded.startsWith('upi://pay?pa=merchant%40okhdfcbank'), 'UPI payment URI correctly structures standard payload');

// 7. Event iCalendar Encoder
const evtRes = encodeEvent({
  title: 'Keynote 2026',
  startDateTime: '2026-11-20T10:00:00',
  endDateTime: '2026-11-20T12:00:00',
  location: 'Hall A'
});
assert(evtRes.isValid && evtRes.encoded.includes('BEGIN:VCALENDAR') && evtRes.encoded.includes('SUMMARY:Keynote 2026'), 'Event iCalendar formats VEVENT envelope');

// 8. Contrast Calculation
const contrastClassic = calculateContrastRatio('#000000', '#FFFFFF');
assert(contrastClassic.ratio === 21 && contrastClassic.isForegroundDarker, 'Classic black on white has 21:1 contrast');

const contrastLow = calculateContrastRatio('#E0E0E0', '#FFFFFF');
assert(contrastLow.ratio < 2.5, 'Light gray on white correctly detected as low contrast');

// 9. Scanability Guidance Engine
const reportLowContrast = evaluateScanability('https://example.com', {
  foregroundColor: '#E0E0E0',
  backgroundColor: '#FFFFFF',
  transparentBackground: false,
  dotType: 'rounded',
  cornerSquareType: 'square',
  cornerDotType: 'square',
  errorCorrectionLevel: 'M',
  margin: 16,
  size: 512,
  logoSize: 0.2,
  logoMargin: 4,
  logoBackground: true
});
assert(reportLowContrast.grade === 'F' && reportLowContrast.advice.some(a => a.id === 'contrast-critical'), 'Scanability engine assigns Grade F and warning for poor contrast');

const reportLogoWithLowEC = evaluateScanability('https://example.com', {
  foregroundColor: '#000000',
  backgroundColor: '#FFFFFF',
  transparentBackground: false,
  dotType: 'rounded',
  cornerSquareType: 'square',
  cornerDotType: 'square',
  errorCorrectionLevel: 'L',
  margin: 16,
  size: 512,
  logoUrl: 'data:image/png;base64,sample',
  logoSize: 0.25,
  logoMargin: 4,
  logoBackground: true
});
assert(reportLogoWithLowEC.advice.some(a => a.id === 'logo-ec-l'), 'Scanability engine warns when logo is paired with Level L error correction');

console.log(`\nTEST SUMMARY: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
