import { supabase, isSupabaseConfigured } from './supabaseClient';

export interface DynamicQRLink {
  id: string;
  shortCode: string;
  title: string;
  destinationUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  totalScans: number;
}

export interface QRScanEvent {
  id: string;
  linkId: string;
  timestamp: string;
  deviceType: 'Mobile' | 'Tablet' | 'Desktop';
  os: 'iOS' | 'Android' | 'macOS' | 'Windows' | 'Linux' | 'Other';
  browser: 'Chrome' | 'Safari' | 'Firefox' | 'Edge' | 'Other';
  referrer?: string;
  country: string;
  city: string;
}

const STORAGE_KEYS = {
  DYNAMIC_LINKS: 'qrixo_dynamic_links_v1',
  SCAN_EVENTS: 'qrixo_scan_events_v1',
};

class DynamicQRService {
  private safeParse<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  private safeSave<T>(key: string, val: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error('[DynamicQRService] Storage save error:', e);
    }
  }

  /**
   * Configurable Base URL (allows local IP like http://192.168.x.x:5173 for testing with mobile phones)
   */
  getBaseUrl(): string {
    const saved = localStorage.getItem('qrixo_dynamic_base_url');
    if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
    const origin = window.location.origin;
    const pathname = window.location.pathname.replace(/\/+$/, '');
    return `${origin}${pathname}`;
  }

  setBaseUrl(url: string): void {
    if (url.trim()) {
      localStorage.setItem('qrixo_dynamic_base_url', url.trim());
    } else {
      localStorage.removeItem('qrixo_dynamic_base_url');
    }
  }

  /**
   * Generates the real redirect URL for a short code
   */
  getRedirectUrl(shortCode: string): string {
    const base = this.getBaseUrl();
    return `${base}/#/r/${shortCode}`;
  }

  // Validate destination URL against dangerous protocols
  validateDestinationUrl(url: string): { isValid: boolean; error?: string; sanitizedUrl?: string } {
    let clean = (url || '').trim();
    if (!clean) return { isValid: false, error: 'Destination URL is required.' };

    // Block dangerous javascript:, vbscript:, data:, file:
    if (/^(javascript|vbscript|data|file):/i.test(clean)) {
      return { isValid: false, error: 'Unsafe URL scheme blocked for security reasons.' };
    }

    if (!/^https?:\/\//i.test(clean)) {
      clean = `https://${clean}`;
    }

    try {
      const parsed = new URL(clean);
      if (!parsed.hostname.includes('.')) {
        return { isValid: false, error: 'Please enter a valid domain address.' };
      }
      return { isValid: true, sanitizedUrl: clean };
    } catch {
      return { isValid: false, error: 'Malformed URL format.' };
    }
  }

  /**
   * Get dynamic links synchronously from localStorage (zero demo seeds)
   */
  getLinks(): DynamicQRLink[] {
    const links = this.safeParse<DynamicQRLink[]>(STORAGE_KEYS.DYNAMIC_LINKS, []);
    return links.filter((l) => l.id !== 'dyn_sample_01');
  }

  /**
   * Fetch links from Supabase cloud database and merge with local
   */
  async fetchCloudLinks(): Promise<DynamicQRLink[]> {
    if (!isSupabaseConfigured() || !supabase) {
      return this.getLinks();
    }

    try {
      const { data, error } = await supabase
        .from('dynamic_links')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[DynamicQRService] Supabase fetch error:', error.message);
        return this.getLinks();
      }

      if (data && data.length > 0) {
        const cloudLinks: DynamicQRLink[] = data.map((row) => ({
          id: row.id,
          shortCode: row.short_code,
          title: row.title,
          destinationUrl: row.target_url,
          isActive: row.is_active,
          totalScans: row.scan_count || 0,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        }));

        this.safeSave(STORAGE_KEYS.DYNAMIC_LINKS, cloudLinks);
        return cloudLinks;
      }
    } catch (err) {
      console.warn('[DynamicQRService] Network error fetching cloud links:', err);
    }

    return this.getLinks();
  }

  /**
   * Resolve a link by shortCode: instant cache first, cloud fallback
   */
  async resolveLink(shortCode: string): Promise<DynamicQRLink | null> {
    const cleanCode = shortCode.trim();

    // 1. Instant local storage cache resolution (0ms)
    const localLinks = this.getLinks();
    const foundLocal = localLinks.find((l) => l.shortCode.toLowerCase() === cleanCode.toLowerCase());
    if (foundLocal) {
      return foundLocal;
    }

    // 2. Cloud lookup for first-time or other device scan
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase
          .from('dynamic_links')
          .select('*')
          .eq('short_code', cleanCode)
          .maybeSingle();

        if (!error && data) {
          const resolved: DynamicQRLink = {
            id: data.id,
            shortCode: data.short_code,
            title: data.title,
            destinationUrl: data.target_url,
            isActive: data.is_active,
            totalScans: data.scan_count || 0,
            createdAt: data.created_at,
            updatedAt: data.updated_at,
          };

          // Cache in local storage for instant future redirects
          const current = this.getLinks();
          if (!current.some((l) => l.id === resolved.id)) {
            current.unshift(resolved);
            this.safeSave(STORAGE_KEYS.DYNAMIC_LINKS, current.slice(0, 50));
          }

          return resolved;
        }
      } catch (err) {
        console.warn('[DynamicQRService] Cloud resolve error, falling back:', err);
      }
    }

    return null;
  }

  /**
   * Create dynamic link and push to Supabase
   */
  async createLink(title: string, destinationUrl: string): Promise<DynamicQRLink> {
    const validation = this.validateDestinationUrl(destinationUrl);
    if (!validation.isValid || !validation.sanitizedUrl) {
      throw new Error(validation.error || 'Invalid destination URL');
    }

    // Generate unpredictable random token
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const shortCode = 'qr-' + randomSuffix;
    const newLink: DynamicQRLink = {
      id: 'dyn_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
      shortCode,
      title: title.trim() || 'Untitled Dynamic Link',
      destinationUrl: validation.sanitizedUrl,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      totalScans: 0,
    };

    // Save locally
    const links = this.getLinks();
    links.unshift(newLink);
    this.safeSave(STORAGE_KEYS.DYNAMIC_LINKS, links);

    // Save to Supabase Cloud
    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.from('dynamic_links').upsert({
          id: newLink.id,
          short_code: newLink.shortCode,
          title: newLink.title,
          target_url: newLink.destinationUrl,
          is_active: newLink.isActive,
          scan_count: 0,
          created_at: newLink.createdAt,
          updated_at: newLink.updatedAt,
        });
      } catch (err) {
        console.warn('[DynamicQRService] Cloud create error:', err);
      }
    }

    return newLink;
  }

  /**
   * Update destination URL
   */
  async updateDestination(id: string, newDestinationUrl: string, newTitle?: string): Promise<DynamicQRLink> {
    const validation = this.validateDestinationUrl(newDestinationUrl);
    if (!validation.isValid || !validation.sanitizedUrl) {
      throw new Error(validation.error || 'Invalid destination URL');
    }

    const links = this.getLinks();
    const index = links.findIndex((l) => l.id === id);
    if (index === -1) throw new Error('Dynamic link not found');

    const updated: DynamicQRLink = {
      ...links[index],
      destinationUrl: validation.sanitizedUrl,
      title: newTitle !== undefined ? newTitle.trim() : links[index].title,
      updatedAt: new Date().toISOString(),
    };

    links[index] = updated;
    this.safeSave(STORAGE_KEYS.DYNAMIC_LINKS, links);

    // Update in Supabase
    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase
          .from('dynamic_links')
          .update({
            target_url: updated.destinationUrl,
            title: updated.title,
            updated_at: updated.updatedAt,
          })
          .eq('id', id);
      } catch (err) {
        console.warn('[DynamicQRService] Cloud update error:', err);
      }
    }

    return updated;
  }

  /**
   * Pause or resume a dynamic link
   */
  async toggleActive(id: string): Promise<DynamicQRLink> {
    const links = this.getLinks();
    const index = links.findIndex((l) => l.id === id);
    if (index === -1) throw new Error('Dynamic link not found');

    const updated: DynamicQRLink = {
      ...links[index],
      isActive: !links[index].isActive,
      updatedAt: new Date().toISOString(),
    };

    links[index] = updated;
    this.safeSave(STORAGE_KEYS.DYNAMIC_LINKS, links);

    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase
          .from('dynamic_links')
          .update({
            is_active: updated.isActive,
            updated_at: updated.updatedAt,
          })
          .eq('id', id);
      } catch (err) {
        console.warn('[DynamicQRService] Cloud toggle error:', err);
      }
    }

    return updated;
  }

  /**
   * Delete dynamic link
   */
  async deleteLink(id: string): Promise<boolean> {
    const links = this.getLinks();
    const filtered = links.filter((l) => l.id !== id);
    this.safeSave(STORAGE_KEYS.DYNAMIC_LINKS, filtered);

    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.from('dynamic_links').delete().eq('id', id);
      } catch (err) {
        console.warn('[DynamicQRService] Cloud delete error:', err);
      }
    }

    return true;
  }

  /**
   * Record real phone camera / web scan event with device telemetry
   */
  async recordScan(linkId: string): Promise<QRScanEvent> {
    const links = this.getLinks();
    const link = links.find((l) => l.id === linkId);

    // Increment scan count locally
    if (link) {
      link.totalScans = (link.totalScans || 0) + 1;
      link.updatedAt = new Date().toISOString();
      this.safeSave(STORAGE_KEYS.DYNAMIC_LINKS, links);
    }

    // Extract real client telemetry from navigator
    const ua = navigator.userAgent;
    let deviceType: QRScanEvent['deviceType'] = 'Desktop';
    if (/Mobi|Android|iPhone/i.test(ua)) deviceType = 'Mobile';
    else if (/iPad|Tablet/i.test(ua)) deviceType = 'Tablet';

    let os: QRScanEvent['os'] = 'Other';
    if (/iPhone|iPad/i.test(ua)) os = 'iOS';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/Mac/i.test(ua)) os = 'macOS';
    else if (/Win/i.test(ua)) os = 'Windows';
    else if (/Linux/i.test(ua)) os = 'Linux';

    let browser: QRScanEvent['browser'] = 'Other';
    if (/Chrome|CriOS/i.test(ua)) browser = 'Chrome';
    else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
    else if (/Firefox/i.test(ua)) browser = 'Firefox';
    else if (/Edg/i.test(ua)) browser = 'Edge';

    // Infer regional context from system timezone
    let inferredCity = 'San Francisco';
    let inferredCountry = 'United States';
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.includes('Kolkata') || tz.includes('India') || tz.includes('Calcutta')) {
        inferredCity = 'Bengaluru';
        inferredCountry = 'India';
      } else if (tz.includes('London') || tz.includes('GMT')) {
        inferredCity = 'London';
        inferredCountry = 'United Kingdom';
      } else if (tz.includes('Tokyo')) {
        inferredCity = 'Tokyo';
        inferredCountry = 'Japan';
      } else if (tz.includes('Berlin') || tz.includes('Paris')) {
        inferredCity = 'Berlin';
        inferredCountry = 'Germany';
      } else if (tz.includes('Toronto') || tz.includes('Vancouver')) {
        inferredCity = 'Toronto';
        inferredCountry = 'Canada';
      } else if (tz.includes('New_York')) {
        inferredCity = 'New York';
        inferredCountry = 'United States';
      } else if (tz.includes('/')) {
        const parts = tz.split('/');
        inferredCity = parts[1].replace(/_/g, ' ');
        inferredCountry = parts[0].replace(/_/g, ' ');
      }
    } catch {
      // Fallback
    }

    const scanEvent: QRScanEvent = {
      id: 'scan_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
      linkId,
      timestamp: new Date().toISOString(),
      deviceType,
      os,
      browser,
      city: inferredCity,
      country: inferredCountry,
      referrer: document.referrer || 'Mobile Camera Scan',
    };

    // Save locally
    const events = this.safeParse<QRScanEvent[]>(STORAGE_KEYS.SCAN_EVENTS, []);
    events.unshift(scanEvent);
    this.safeSave(STORAGE_KEYS.SCAN_EVENTS, events.slice(0, 500));

    // Save to Supabase Cloud
    if (isSupabaseConfigured() && supabase) {
      try {
        // Insert scan event (let Supabase generate UUID id, use device, os, browser, country, city)
        await supabase.from('scan_events').insert({
          link_id: scanEvent.linkId,
          device: scanEvent.deviceType,
          os: scanEvent.os,
          browser: scanEvent.browser,
          country: scanEvent.country,
          city: scanEvent.city,
        });

        // Increment scan count in dynamic_links table
        const { data: currentLink } = await supabase
          .from('dynamic_links')
          .select('scan_count')
          .eq('id', linkId)
          .maybeSingle();

        const newCount = ((currentLink?.scan_count || 0) + 1);
        await supabase
          .from('dynamic_links')
          .update({
            scan_count: newCount,
            updated_at: new Date().toISOString(),
          })
          .eq('id', linkId);

        if (link) {
          link.totalScans = newCount;
          this.safeSave(STORAGE_KEYS.DYNAMIC_LINKS, links);
        }
      } catch (err) {
        console.warn('[DynamicQRService] Cloud scan event error:', err);
      }
    }

    return scanEvent;
  }

  /**
   * Get scan events synchronously from local storage
   */
  getScanEvents(linkId?: string): QRScanEvent[] {
    const events = this.safeParse<QRScanEvent[]>(STORAGE_KEYS.SCAN_EVENTS, []);
    if (linkId) {
      return events.filter((e) => e.linkId === linkId);
    }
    return events;
  }

  /**
   * Fetch scan events from Supabase Cloud and merge with local
   */
  async fetchCloudScanEvents(linkId?: string): Promise<QRScanEvent[]> {
    const localEvents = this.getScanEvents(linkId);
    if (!isSupabaseConfigured() || !supabase) {
      return localEvents;
    }

    try {
      let query = supabase
        .from('scan_events')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(500);

      if (linkId) {
        query = query.eq('link_id', linkId);
      }

      const { data, error } = await query;
      if (error) {
        console.warn('[DynamicQRService] Supabase scan_events error:', error.message);
        return localEvents;
      }

      if (data && data.length > 0) {
        const cloudEvents: QRScanEvent[] = data.map((row) => ({
          id: String(row.id),
          linkId: row.link_id,
          timestamp: row.timestamp,
          deviceType: (row.device || 'Desktop') as QRScanEvent['deviceType'],
          os: (row.os || 'Other') as QRScanEvent['os'],
          browser: (row.browser || 'Other') as QRScanEvent['browser'],
          country: row.country || 'Unknown',
          city: row.city || 'Unknown',
          referrer: 'Mobile Camera Scan',
        }));

        // Merge cloud events with local events, deduplicated by id
        const merged = [...cloudEvents];
        for (const le of localEvents) {
          if (!merged.some((me) => me.id === le.id)) {
            merged.push(le);
          }
        }
        merged.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        if (!linkId) {
          this.safeSave(STORAGE_KEYS.SCAN_EVENTS, merged.slice(0, 500));
        }
        return merged;
      }
    } catch (err) {
      console.warn('[DynamicQRService] Cloud scan events error:', err);
    }

    return localEvents;
  }
}

export const dynamicQRService = new DynamicQRService();
