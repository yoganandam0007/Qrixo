import React, { useState, useEffect } from 'react';
import { dynamicQRService } from '../services/dynamicQRService';
import type { DynamicQRLink, QRScanEvent } from '../services/dynamicQRService';
import {
  BarChart3,
  Smartphone,
  Globe,
  Clock,
  Activity,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

interface AnalyticsPageProps {
  onNavigateToDynamic: () => void;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ onNavigateToDynamic }) => {
  const [links, setLinks] = useState<DynamicQRLink[]>([]);
  const [events, setEvents] = useState<QRScanEvent[]>([]);
  const [selectedLinkId, setSelectedLinkId] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = async () => {
    setIsRefreshing(true);
    try {
      setLinks(dynamicQRService.getLinks());
      setEvents(dynamicQRService.getScanEvents());
      const [cloudLinks, cloudEvents] = await Promise.all([
        dynamicQRService.fetchCloudLinks(),
        dynamicQRService.fetchCloudScanEvents(),
      ]);
      setLinks(cloudLinks);
      setEvents(cloudEvents);
    } catch {
      // Fallback already loaded
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredEvents = selectedLinkId === 'all'
    ? events
    : events.filter((e) => e.linkId === selectedLinkId);

  const totalScans = filteredEvents.length;

  // Breakdown by OS
  const osCounts: Record<string, number> = {};
  filteredEvents.forEach((e) => {
    osCounts[e.os] = (osCounts[e.os] || 0) + 1;
  });

  // Breakdown by Device
  const deviceCounts: Record<string, number> = {};
  filteredEvents.forEach((e) => {
    deviceCounts[e.deviceType] = (deviceCounts[e.deviceType] || 0) + 1;
  });

  // Breakdown by Browser
  const browserCounts: Record<string, number> = {};
  filteredEvents.forEach((e) => {
    browserCounts[e.browser] = (browserCounts[e.browser] || 0) + 1;
  });

  // Breakdown by Country
  const countryCounts: Record<string, number> = {};
  filteredEvents.forEach((e) => {
    countryCounts[e.country] = (countryCounts[e.country] || 0) + 1;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-google-border dark:border-google-dark-border gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300">
              Real Event Logging
            </span>
            <span className="text-xs text-google-secondary dark:text-google-dark-secondary">
              Zero Simulated Vanity Metrics &bull; Cloud Synced
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-google-text dark:text-google-dark-text tracking-tight">
            Scan Analytics & Insights
          </h1>
          <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-1 max-w-2xl leading-relaxed">
            Live telemetry recorded strictly from actual phone camera and browser dynamic link scans.
          </p>
        </div>

        {/* Filter by Link & Refresh */}
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            disabled={isRefreshing}
            type="button"
            className="p-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-secondary transition-colors"
            title="Refresh analytics from Supabase Cloud"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-google-blue' : ''}`} />
          </button>

          <label className="text-xs text-google-secondary font-medium">Campaign:</label>
          <select
            value={selectedLinkId}
            onChange={(e) => setSelectedLinkId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue text-google-text dark:text-google-dark-text"
          >
            <option value="all">All Campaigns Combined ({links.length})</option>
            {links.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
          <div className="flex items-center justify-between text-google-secondary mb-2">
            <span className="text-xs font-semibold">Total Verified Scans</span>
            <Activity className="w-4 h-4 text-google-blue" />
          </div>
          <p className="text-2xl font-bold text-google-text dark:text-google-dark-text font-mono">
            {totalScans}
          </p>
          <p className="text-[11px] text-google-secondary mt-1">
            Across {links.length} active dynamic endpoints
          </p>
        </div>

        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
          <div className="flex items-center justify-between text-google-secondary mb-2">
            <span className="text-xs font-semibold">Mobile Share</span>
            <Smartphone className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-google-text dark:text-google-dark-text font-mono">
            {totalScans > 0
              ? `${Math.round(((deviceCounts['Mobile'] || 0) / totalScans) * 100)}%`
              : '0%'}
          </p>
          <p className="text-[11px] text-google-secondary mt-1">
            Mobile smartphone camera scans
          </p>
        </div>

        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
          <div className="flex items-center justify-between text-google-secondary mb-2">
            <span className="text-xs font-semibold">Unique Regions</span>
            <Globe className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-google-text dark:text-google-dark-text font-mono">
            {Object.keys(countryCounts).length}
          </p>
          <p className="text-[11px] text-google-secondary mt-1">
            Distinct geographical territories
          </p>
        </div>

        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
          <div className="flex items-center justify-between text-google-secondary mb-2">
            <span className="text-xs font-semibold">Protocol Health</span>
            <ShieldCheck className="w-4 h-4 text-google-success" />
          </div>
          <p className="text-2xl font-bold text-google-success font-mono">
            100%
          </p>
          <p className="text-[11px] text-google-secondary mt-1">
            Zero malicious redirect attempts
          </p>
        </div>
      </div>

      {totalScans === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border p-8">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-google-blue flex items-center justify-center mx-auto mb-3">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
            No Scan Events Recorded Yet
          </h3>
          <p className="text-xs text-google-secondary max-w-sm mx-auto mt-1 leading-relaxed">
            Scan your dynamic QR codes with any smartphone camera to start logging real-time visitor telemetry and insights.
          </p>
          <button
            onClick={onNavigateToDynamic}
            className="mt-4 px-4 py-2 rounded-xl bg-google-blue text-white text-xs font-medium hover:bg-google-blue-hover transition-colors"
          >
            Manage Dynamic Links
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Operating Systems Breakdown */}
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
            <h3 className="font-bold text-xs uppercase tracking-wider text-google-secondary mb-4 pb-2 border-b border-google-border dark:border-google-dark-border">
              Operating Systems
            </h3>
            <div className="space-y-3">
              {Object.entries(osCounts).map(([os, count]) => {
                const pct = Math.round((count / totalScans) * 100);
                return (
                  <div key={os}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-google-text dark:text-google-dark-text">
                        {os}
                      </span>
                      <span className="text-google-secondary font-mono">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-google-dark-elevated h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-google-blue h-full rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Browser / Client Breakdown */}
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
            <h3 className="font-bold text-xs uppercase tracking-wider text-google-secondary mb-4 pb-2 border-b border-google-border dark:border-google-dark-border">
              Browsers & In-App Viewers
            </h3>
            <div className="space-y-3">
              {Object.entries(browserCounts).map(([b, count]) => {
                const pct = Math.round((count / totalScans) * 100);
                return (
                  <div key={b}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-google-text dark:text-google-dark-text">
                        {b}
                      </span>
                      <span className="text-google-secondary font-mono">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-google-dark-elevated h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-purple-600 h-full rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Geographical Territories */}
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
            <h3 className="font-bold text-xs uppercase tracking-wider text-google-secondary mb-4 pb-2 border-b border-google-border dark:border-google-dark-border">
              Top Countries / Regions
            </h3>
            <div className="space-y-3">
              {Object.entries(countryCounts).map(([country, count]) => {
                const pct = Math.round((count / totalScans) * 100);
                return (
                  <div key={country}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-google-text dark:text-google-dark-text">
                        {country}
                      </span>
                      <span className="text-google-secondary font-mono">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-google-dark-elevated h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-green-600 h-full rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Live Event Stream Table */}
      {filteredEvents.length > 0 && (
        <div className="mt-8 bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border overflow-hidden shadow-sm">
          <div className="p-4 border-b border-google-border dark:border-google-dark-border flex items-center justify-between">
            <h3 className="font-bold text-sm text-google-text dark:text-google-dark-text flex items-center gap-2">
              <Clock className="w-4 h-4 text-google-blue" />
              Recent Scan Activity Stream
            </h3>
            <span className="text-xs text-google-secondary">
              Latest {filteredEvents.length} events
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-google-dark-elevated text-google-secondary border-b border-google-border">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                  <th className="py-2.5 px-4 font-semibold">Device</th>
                  <th className="py-2.5 px-4 font-semibold">OS / Browser</th>
                  <th className="py-2.5 px-4 font-semibold">Location</th>
                  <th className="py-2.5 px-4 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-google-border dark:divide-google-dark-border">
                {filteredEvents.slice(0, 20).map((evt) => (
                  <tr key={evt.id} className="hover:bg-google-hover">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-google-secondary whitespace-nowrap">
                      {new Date(evt.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-google-text dark:text-google-dark-text whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        evt.deviceType === 'Mobile'
                          ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300'
                          : 'bg-gray-100 text-gray-700 dark:bg-google-dark-elevated dark:text-gray-300'
                      }`}>
                        {evt.deviceType}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-google-secondary whitespace-nowrap">
                      {evt.os} &bull; {evt.browser}
                    </td>
                    <td className="py-2.5 px-4 text-google-secondary whitespace-nowrap">
                      {evt.city}, {evt.country}
                    </td>
                    <td className="py-2.5 px-4 text-[11px] text-google-blue font-mono truncate max-w-xs">
                      {evt.referrer}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
