"use client";

import { useRef, useCallback } from "react";

import ReactGA from "react-ga4";

declare global {
  interface Window {
    dataLayer: Array<Record<string, unknown>>;
  }
}

export const LEAD_SOURCES = {
  HERO: "hero_banner",
  NAVIGATION: "navbar",
  INTRODUCTION: "introduction_section",
  PRICING: "pricing_section",
  LOCATION: "location_section",
  MASTER_PLAN: "masterplan_section",
  FOOTER: "footer",
  UNKNOWN: "unknown",
} as const;

export const PROPERTY_TYPES = {
  BHK2: "2bhk",
  BHK3: "3bhk",
  BHK4: "4bhk",
} as const;

function normalize(str: string): string {
  return str.toLowerCase().trim().replace(/[\s_]+/g, "_");
}

function getUtmParams(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  const mapping: Array<[string, string]> = [
    ["utm_source", "utm_source"],
    ["source", "utm_source"],
    ["utm_medium", "utm_medium"],
    ["utm_campaign", "utm_campaign"],
    ["utm_term", "utm_term"],
    ["keyword", "utm_term"],
    ["utm_content", "utm_content"],
  ];
  for (const [param, key] of mapping) {
    const val = params.get(param);
    if (val && !utm[key]) utm[key] = val;
  }
  return utm;
}

function trackEvent(
  eventName: string,
  eventType: string,
  source: string,
  action: string,
  propertyType?: string
): void {
  const commonParams: Record<string, string | number> = {
    event_type: eventType,
    source: normalize(source),
    action: normalize(action),
    ...getUtmParams(),
  };

  if (propertyType) {
    commonParams.property_type = propertyType;
  }

  const normalizedName = normalize(eventName);

  // Fire to GA4
  ReactGA.event(normalizedName, commonParams);

  // For submissions, also fire the canonical event name if not already it
  if (eventType === "submission" && normalizedName !== "contact_form_submit") {
    ReactGA.event("contact_form_submit", commonParams);
  }

  // Push to GTM dataLayer
  if (typeof window !== "undefined") {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: normalizedName, ...commonParams });
    if (eventType === "submission" && normalizedName !== "contact_form_submit") {
      window.dataLayer.push({ event: "contact_form_submit", ...commonParams });
    }
  }
}

export function useLeadTracking() {
  const trackButtonClick = (
    source: string,
    action: string,
    propertyType?: string
  ): void => {
    const eventName = `${normalize(source)}_${normalize(action)}_click`;
    trackEvent(eventName, "button_click", source, action, propertyType);
  };

  const trackLinkClick = (
    source: string,
    action: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _url: string
  ): void => {
    trackEvent("external_link_click", "link_click", source, action);
  };

  const trackFormSubmission = (
    source: string,
    action: string,
    propertyType?: string
  ): void => {
    trackEvent("contact_form_submit", "submission", source, action, propertyType);
  };

  const trackFormOpen = (
    source: string,
    action: string,
    propertyType?: string
  ): void => {
    trackEvent("form_modal_open", "form_open", source, action, propertyType);
  };

  const trackPageView = useCallback((pageName: string, url: string): void => {
    trackEvent("page_view", "page_view", "navbar", "navigate", pageName);
    ReactGA.send({
      hitType: "pageview",
      page: url,
      title: pageName,
    });
    if (typeof window !== "undefined") {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: "page_view",
        page_url: url,
        page_title: pageName,
      });
    }
  }, []);

  const seenSections = useRef(new Set<string>());

  const trackSectionView = useCallback((sectionName: string): void => {
    if (!seenSections.current.has(sectionName)) {
      seenSections.current.add(sectionName);
      trackEvent("section_view", "scroll", sectionName, "view");
    }
  }, []);

  return { trackButtonClick, trackLinkClick, trackFormSubmission, trackFormOpen, trackPageView, trackSectionView };
}
