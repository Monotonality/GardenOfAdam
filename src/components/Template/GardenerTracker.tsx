'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import {
  computeScrollPercent,
  createUuid,
  detectDeviceProfile,
  extractReferrerHost,
  getCurrentTheme,
  getOrCreateSessionId,
  isTrackingAllowed,
  normalizeRoutePath,
  parseUtmParams,
  trackEngagement,
  trackPageview,
} from '@/lib/gardener';

interface ActivePageviewState {
  pageviewId: string;
  engagedMs: number;
  visibleSinceMs: number | null;
  maxScrollPct: number;
  lastFlushedSeconds: number;
  lastFlushedScroll: number;
}

export default function GardenerTracker() {
  const pathname = usePathname();
  const activeRef = useRef<ActivePageviewState | null>(null);
  const initialRefCaptured = useRef(false);

  useEffect(() => {
    if (!pathname || !isTrackingAllowed()) return;

    const flushEngagement = (state: ActivePageviewState | null) => {
      if (!state) return;
      const now = Date.now();
      let totalMs = state.engagedMs;
      if (state.visibleSinceMs !== null) {
        totalMs += Math.max(0, now - state.visibleSinceMs);
      }
      const engagedSeconds = Math.min(7200, Math.round(totalMs / 1000));
      const maxScroll = Math.min(100, Math.max(0, state.maxScrollPct));

      if (
        engagedSeconds <= state.lastFlushedSeconds &&
        maxScroll <= state.lastFlushedScroll
      ) {
        return;
      }

      state.lastFlushedSeconds = Math.max(
        state.lastFlushedSeconds,
        engagedSeconds,
      );
      state.lastFlushedScroll = Math.max(state.lastFlushedScroll, maxScroll);

      void trackEngagement({
        p_pageview_id: state.pageviewId,
        p_engaged_seconds: engagedSeconds,
        p_max_scroll_pct: maxScroll,
      }).catch(() => {
        // Telemetry must never surface errors or interrupt navigation
      });
    };

    const pageviewId = createUuid();
    const sessionId = getOrCreateSessionId();
    const normalizedPath = normalizeRoutePath(pathname);
    const viewportWidth = window.innerWidth || null;
    const { device_type, browser, os } = detectDeviceProfile(
      navigator.userAgent,
      viewportWidth ?? 1280,
    );
    const { utm_source, utm_medium, utm_campaign } = parseUtmParams(
      window.location.search,
    );
    const referrerHost = initialRefCaptured.current
      ? null
      : extractReferrerHost(document.referrer);
    initialRefCaptured.current = true;

    const state: ActivePageviewState = {
      pageviewId,
      engagedMs: 0,
      visibleSinceMs:
        document.visibilityState === 'visible' ? Date.now() : null,
      maxScrollPct: computeScrollPercent(),
      lastFlushedSeconds: 0,
      lastFlushedScroll: 0,
    };
    activeRef.current = state;

    void trackPageview({
      p_pageview_id: pageviewId,
      p_session_id: sessionId,
      p_path: normalizedPath,
      p_page_title: document.title || null,
      p_referrer_host: referrerHost,
      p_utm_source: utm_source,
      p_utm_medium: utm_medium,
      p_utm_campaign: utm_campaign,
      p_device_type: device_type,
      p_browser: browser,
      p_os: os,
      p_theme: getCurrentTheme(),
      p_viewport_width: viewportWidth,
    }).catch(() => {
      // Telemetry failures are silently ignored
    });

    let scrollRaf = 0;
    const handleScroll = () => {
      if (scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        const pct = computeScrollPercent();
        if (pct > state.maxScrollPct) {
          state.maxScrollPct = pct;
        }
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (state.visibleSinceMs !== null) {
          state.engagedMs += Math.max(0, Date.now() - state.visibleSinceMs);
          state.visibleSinceMs = null;
        }
        flushEngagement(state);
      } else if (state.visibleSinceMs === null) {
        state.visibleSinceMs = Date.now();
      }
    };

    const handlePageHide = () => {
      if (state.visibleSinceMs !== null) {
        state.engagedMs += Math.max(0, Date.now() - state.visibleSinceMs);
        state.visibleSinceMs = null;
      }
      flushEngagement(state);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      flushEngagement(state);
      activeRef.current = null;
    };
  }, [pathname]);

  return null;
}
