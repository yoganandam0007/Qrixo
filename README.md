# Qrixo — Professional QR Code Generator & Customization Studio

> A clean, responsive, production-ready QR code generation and management platform inspired by the purposeful productivity aesthetic of Google Workspace (Drive, Docs, Material 3 design tokens).

---

## 🚀 Key Features

### 1. 100% Client-Side Static QR Generation
- Generates QR codes directly in the browser using HTML5 Canvas & SVG without any external API calls or tracking.
- Works entirely offline; zero data transmitted to third parties for static QR creation.

### 2. 12 Validated QR Data Types
1. **Website URL** (`https://...` with auto-protocol prefixing)
2. **Plain Text** (Multi-line notes and plain content)
3. **Wi-Fi Network** (`WIFI:T:WPA;S:ssid;P:pass;H:false;;` with automatic escaping of semicolons, colons, and backslashes)
4. **Email Address** (`mailto:` with recipient, subject line, and body)
5. **Phone Number** (`tel:` standard URI)
6. **SMS Message** (`smsto:` standard mobile messaging format)
7. **vCard 3.0 Digital Business Card** (`BEGIN:VCARD ... END:VCARD` with Name, Organization, Title, Phone, Email, URL, Street Address)
8. **WhatsApp Chat** (`https://wa.me/` with automated phone cleaning and message URL encoding)
9. **Location / Maps** (`geo:` and Google Maps coordinates)
10. **Calendar Event** (iCalendar `BEGIN:VCALENDAR ... VEVENT` with Start/End times, summary, and location)
11. **App Store Link** (Direct store links for iOS App Store and Google Play Store)
12. **UPI Payment** (`upi://pay` standard Indian payment specification with Payee VPA, Payee Name, Amount, Currency, and Transaction Note)

### 3. Professional Customization Studio
- **Color Engine**: Foreground and background pickers, hex inputs, transparent background support, and 8 curated palettes.
- **Module Shapes**: 6 dot types (`rounded`, `dots`, `classy`, `classy-rounded`, `extra-rounded`, `square`).
- **Corner Styling**: 3 corner square types (`square`, `dot`, `extra-rounded`) and 2 corner dot types (`square`, `dot`).
- **Logo Integration**: Upload custom PNG/JPG/WebP logos, scale sizing (10%–40%), adjust padding, clear logo, with auto-protection warnings against low error correction.
- **Size & Resolution**: 256px to 4096px export resolutions, quiet zone margin controls, and 4 Error Correction levels (`L: 7%`, `M: 15%`, `Q: 25%`, `H: 30%`).
- **Presets & History**: 8 designer themes, undo/redo state history, randomize, and reset.
- **Scanability Scorecard**: Real-time WCAG 2.1 relative luminance contrast calculation, quiet zone evaluation, logo density checks, and letter-grade scoring (`A+` to `F`) with actionable warnings.

### 4. File Export & Print
- **High-Resolution PNG**
- **Vector SVG** (infinite scalability for print)
- **Lossless JPEG & WebP**
- **Copy to Clipboard** (Instant canvas-to-clipboard image copying and raw payload copying)
- **Print Preview Card Modal**: Printable framed card with Title, Subtitle, and browser print stylesheet.

### 5. Google Drive-Style "My QR Codes" Library
- LocalStorage persistence with an abstracted `IQRStorageService` architecture.
- Folder organization, custom tags, keyword search, and type filtering.
- Grid View and List View.
- Duplicate, rename, edit in studio, download, and delete.
- JSON backup export and restore for easy browser migration.

### 6. Template Gallery
- 10 realistic industry presets (Restaurant Menu, Executive Business Card, Guest Wi-Fi, VIP Event, Link in Bio, UPI Merchant, etc.) with 1-click loading into the Studio.

### 7. Dynamic QR Codes & Scan Analytics
- Educational comparison between Static and Dynamic QR codes.
- Dynamic link routing management with protocol security against malicious URIs (`javascript:`, etc.).
- Scan simulator logging real events (device, browser, OS, city, country, referrer).
- Analytics dashboard displaying scan counts, unique visitors, time graphs, and platform distribution.

---

## 🛠 Tech Stack

- **Framework**: React 19 + TypeScript
- **Styling**: Tailwind CSS (custom Google Workspace tokens: `#1A73E8`, `#F8FAFD`, `#202124`, etc.)
- **Icons**: Lucide React
- **Engine**: `qr-code-styling`
- **Build Tool**: Vite
- **Testing**: Node.js unit test suite via `tsx`

---

## 📦 Getting Started

### Prerequisites
- Node.js 18+ (tested on Node.js v24)
- npm 9+

### Installation
```bash
git clone <repo-url>
cd "QR Studio"
npm install
```

### Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Run Automated Unit Tests
```bash
npm test
```
Runs 12 unit tests verifying encoder formatting, WCAG contrast calculations, and scanability rules.

### Production Build
```bash
npm run build
```
Generates optimized static assets in the `dist/` directory.

### Preview Production Build
```bash
npm run preview
```

---

## 📄 License
MIT License. Built for performance, privacy, and productivity.
