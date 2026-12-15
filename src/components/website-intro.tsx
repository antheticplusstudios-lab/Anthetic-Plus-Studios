import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import "./website-intro.css";

const INTRO_SESSION_KEY = "autumic:intro:seen:v2";
const INTRO_DURATION = 5200;

function isPublicPage(pathname: string) {
  return !/^\/(admin|dashboard|client|workspace|auth|login|signup|api)(\/|$)/i.test(pathname);
}

/**
 * A one-time cinematic AI identity reveal for public pages.
 * Uses the official brand assets and never blocks authenticated workspaces.
 */
export function WebsiteIntro() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const timerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPublicPage(pathname)) {
      setVisible(false);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      timerRef.current = null;
      exitTimerRef.current = null;
      return;
    }

    if (visible || timerRef.current !== null) return;

    try {
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY)) return;
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Storage can be unavailable in privacy modes; the intro still works for this visit.
    }

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    setVisible(true);
    setExiting(false);
    timerRef.current = window.setTimeout(() => setExiting(true), INTRO_DURATION - 520);
    exitTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      timerRef.current = null;
      exitTimerRef.current = null;
    }, INTRO_DURATION);

    // Root shell remains mounted for the app lifetime. Avoid effect cleanup here:
    // React Strict Mode replays mount effects in development.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isPublicPage(pathname)) return;
    setVisible(false);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    timerRef.current = null;
    exitTimerRef.current = null;
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      setExiting(true);
      timerRef.current = null;
      exitTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        exitTimerRef.current = null;
      }, 520);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible]);

  if (!visible) return null;

  const skip = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    setExiting(true);
    timerRef.current = null;
    exitTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      exitTimerRef.current = null;
    }, 520);
  };

  return (
    <div
      className={`autumic-intro${exiting ? " is-exiting" : ""}`}
      role="region"
      aria-label="Autumic introduction"
    >
      <div className="autumic-intro__ambient" aria-hidden="true" />
      <div className="autumic-intro__grid" aria-hidden="true" />
      <div className="autumic-intro__particles" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <i key={index} />
        ))}
      </div>
      <div className="autumic-intro__stage" aria-hidden="true">
        <div className="autumic-intro__orbit autumic-intro__orbit--one" />
        <div className="autumic-intro__orbit autumic-intro__orbit--two" />
        <div className="autumic-intro__orbit autumic-intro__orbit--three" />
        <div className="autumic-intro__core">
          <span />
          <span />
          <span />
        </div>
        <svg className="autumic-intro__network" viewBox="0 0 720 420" fill="none">
          <path d="M360 210 142 94 76 218 190 334 360 210 552 92 648 220 520 342 360 210Z" />
          <path d="m142 94 220 116 190-118M76 218l284-8 160 132M190 334l170-124 288 10" />
          <path d="m142 94 48 240m362-242-32 250M76 218l72-124m500 126L552 92" />
          <g>
            <circle cx="360" cy="210" r="5" />
            <circle cx="142" cy="94" r="3" />
            <circle cx="76" cy="218" r="3" />
            <circle cx="190" cy="334" r="3" />
            <circle cx="552" cy="92" r="3" />
            <circle cx="648" cy="220" r="3" />
            <circle cx="520" cy="342" r="3" />
          </g>
        </svg>
      </div>

      <div className="autumic-intro__content">
        <div className="autumic-intro__identity">
          <img
            className="autumic-intro__symbol"
            src="/brand/autumics-symbol.svg"
            alt=""
            draggable={false}
          />
          <span className="autumic-intro__divider" aria-hidden="true" />
          <img
            className="autumic-intro__wordmark"
            src="/brand/autumics-wordmark.svg"
            alt="Autumic"
            draggable={false}
          />
        </div>
        <p className="autumic-intro__tagline">BUILD TO AUTOMATE</p>
        <p className="autumic-intro__descriptor">INTELLIGENCE IN MOTION</p>
      </div>

      <div className="autumic-intro__footer" aria-hidden="true">
        <span>THINK</span>
        <span className="autumic-intro__progress"><i /></span>
        <span>CREATE</span>
        <span className="autumic-intro__footer-dot">•</span>
        <span>AUTOMATE</span>
      </div>
      <button className="autumic-intro__skip" type="button" onClick={skip}>
        Skip intro <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}
