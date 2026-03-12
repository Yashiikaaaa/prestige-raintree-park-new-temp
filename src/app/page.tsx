"use client"

import { useEffect, useRef, useState, ReactNode } from "react"
import { usePathname } from "next/navigation"
import ReactGA from "react-ga4"

import Navigation from "@/components/navigation"
import Hero from "@/components/hero"
import QuickStats from "@/components/quick-stats"
import Introduction from "@/components/introduction"
import WhyChoose from "@/components/why-choose"
import PricingPlots from "@/components/pricing-plots"
import LocationMap from "@/components/location-map"
import Gallery from "@/components/gallery"
import Amenities from "@/components/amenities"
import FAQs from "@/components/faqs"
import Footer from "@/components/footer"
import MasterPlan from "@/components/master-plan"
import { useLeadTracking, LEAD_SOURCES } from "@/hooks/useLeadTracking"

// Helper component to track when a section comes into view
function SectionTracker({
  children,
  sectionName
}: {
  children: ReactNode;
  sectionName: string
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { trackSectionView } = useLeadTracking();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          trackSectionView(sectionName);
        }
      },
      { threshold: 0.1 } // Fired when 10% of the section is visible
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [sectionName, trackSectionView]);

  return <div ref={ref}>{children}</div>;
}

export default function Home() {
  const pathname = usePathname()
  const gaInitialized = useRef(false)

  useEffect(() => {
    if (gaInitialized.current) return
    const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "G-01FEXL28CR"
    if (!GA_ID) return
    ReactGA.initialize(GA_ID)
    gaInitialized.current = true
  }, [])

  useEffect(() => {
    ReactGA.send({
      hitType: "pageview",
      page: pathname,
      title: document.title,
    })
  }, [pathname])

  return (
    <main className="w-full">
      <Navigation />
      <SectionTracker sectionName={LEAD_SOURCES.HERO}>
        <Hero />
      </SectionTracker>
      <QuickStats />
      <SectionTracker sectionName={LEAD_SOURCES.INTRODUCTION}>
        <Introduction />
      </SectionTracker>
      <WhyChoose />
      <SectionTracker sectionName={LEAD_SOURCES.PRICING}>
        <PricingPlots />
      </SectionTracker>
      <SectionTracker sectionName={LEAD_SOURCES.LOCATION}>
        <LocationMap />
      </SectionTracker>
      <SectionTracker sectionName="gallery_section">
        <Gallery />
      </SectionTracker>
      <SectionTracker sectionName="amenities_section">
        <Amenities />
      </SectionTracker>
      <SectionTracker sectionName={LEAD_SOURCES.MASTER_PLAN}>
        <MasterPlan />
      </SectionTracker>
      <SectionTracker sectionName="faqs_section">
        <FAQs />
      </SectionTracker>
      <Footer />
    </main>
  )
}
