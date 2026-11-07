"use client";

import { ArrowLeft, Clock, Mail, Phone } from "lucide-react";
import { r2BgStyle, R2_AVIF_BG } from "@/lib/r2";
import { trackEvent } from "@/lib/analytics";
import styles from "./ContactPage.module.css";

/*
 * The Contact page (the navbar's "Contact"). The artwork is the page: see ContactPage.module.css for how the text and the
 * map are laid over its two panels. Its content (the emails, phones, Instagram and YouTube) is the same as the home page's
 * footer.
 */

/** the artwork, as AVIF (about 100 KB) for browsers that take it and WebP for the rest; both come from R2 */
const ART = "/assets/contact-page-bg.webp";

/** The working hours shown under "Get in touch". */
const WORKING_HOURS = ["Monday to Saturday", "10:00 AM to 6:00 PM IST"];

/**
 * The same map the footer shows, at the address Google redirects its old embed link
 * (maps.google.com/maps?q=Rishihood University Sonipat...&output=embed) to: asking for it directly saves the visit to
 * maps.google.com and its redirect (a second connection to set up) before the map starts to load.
 */
const MAP_EMBED_URL = "https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1sRishihood+University+Sonipat!6i14!3m1!1sen!5m1!1sen";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <polygon points="10 15 15 12 10 9" fill="currentColor" />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <main className={styles.page}>
      {/* the map comes from here: React moves this to the <head>, so the connection is set up while the page loads */}
      <link rel="preconnect" href="https://www.google.com" />
      <div className={styles.stage}>
        {/* the artwork (its title, panels and icons are part of the picture) */}
        <div aria-hidden="true" className={`${styles.art} ${R2_AVIF_BG}`} style={r2BgStyle(ART)} />
        <h1 className="sr-only">Let&apos;s Connect</h1>

        {/* a full page load on purpose, like the Events and About pages: the home page opens on the game and its intro scripts */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={`${styles.back} font-yatra`}>
          <ArrowLeft size={16} /> Back to Damru
        </a>

        {/* ---- Get in touch ---- */}
        <section aria-labelledby="get-in-touch" className={`${styles.panel} ${styles.left}`}>
          <h2 id="get-in-touch" className={`${styles.tab} font-rakkas`}>
            Get in touch
          </h2>
          <div className={styles.body}>
            <div className={styles.row}>
              <span className={styles.icon} aria-hidden="true">
                <Mail strokeWidth={1.8} />
              </span>
              <div className={styles.text}>
                <span className={`${styles.label} font-yatra`}>Email</span>
                <a href="mailto:damru@rishihood.edu.in" onClick={() => trackEvent("contact_click", { method: "email" })} className={styles.value}>
                  damru@rishihood.edu.in
                </a>
                <a href="mailto:support@rishihood.edu.in" onClick={() => trackEvent("contact_click", { method: "email" })} className={styles.value}>
                  support@rishihood.edu.in
                </a>
              </div>
            </div>

            <div className={styles.row}>
              <span className={styles.icon} aria-hidden="true">
                <Phone strokeWidth={1.8} />
              </span>
              <div className={styles.text}>
                <span className={`${styles.label} font-yatra`}>Phone</span>
                <a href="tel:+919058407811" onClick={() => trackEvent("contact_click", { method: "phone" })} className={styles.value}>
                  +91 90584 07811
                </a>
                <a href="tel:+919667216931" onClick={() => trackEvent("contact_click", { method: "phone" })} className={styles.value}>
                  +91 96672 16931
                </a>
              </div>
            </div>

            <div className={styles.row}>
              <span className={styles.icon} aria-hidden="true">
                <Clock strokeWidth={1.8} />
              </span>
              <div className={styles.text}>
                <span className={`${styles.label} font-yatra`}>Working Hours</span>
                {WORKING_HOURS.map((line) => (
                  <span key={line} className={styles.value}>
                    {line}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.socials}>
            <a
              href="https://www.instagram.com/damru.fest/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              onClick={() => trackEvent("instagram_click", { link_location: "contact" })}
              className={styles.social}
            >
              <InstagramIcon />
            </a>
            <a href="https://www.youtube.com/@Rishihood" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className={styles.social}>
              <YoutubeIcon />
            </a>
          </div>
        </section>

        {/* ---- Find us ---- */}
        <section aria-labelledby="find-us" className={`${styles.panel} ${styles.right}`}>
          <h2 id="find-us" className={`${styles.tab} font-rakkas`}>
            Find us
          </h2>
          <div className={styles.mapBox}>
            <iframe
              title="Rishihood University Map Location"
              src={MAP_EMBED_URL}
              className={styles.map}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
