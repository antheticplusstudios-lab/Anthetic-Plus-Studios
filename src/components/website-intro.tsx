import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import "./website-intro.css";

const INTRO_SESSION_KEY = "autumic:intro:seen:v1";
const INTRO_DURATION = 3800;

function isPublicPage(pathname: string) {
  return !/^\/(admin|dashboard|client|workspace|auth|login|signup|api)(\/|$)/i.test(pathname);
}

/**
 * A one-time-per-tab cinematic brand reveal for public pages.
 * It never blocks authenticated workspaces, route navigation, or reduced-motion users.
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
    timerRef.current = window.setTimeout(() => setExiting(true), INTRO_DURATION - 420);
    exitTimerRef.current = window.setTimeout(() => {
      setVisible(false);
      timerRef.current = null;
      exitTimerRef.current = null;
    }, INTRO_DURATION);

    // Root shell remains mounted for the app lifetime. Avoid effect cleanup here:
    // React Strict Mode replays mount effects in development.
    // The intro is intentionally started once for the initial public route.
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
      }, 420);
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
    }, 420);
  };

  return (
    <div
      className={`autumic-intro${exiting ? " is-exiting" : ""}`}
      role="region"
      aria-label="Autumic introduction"
    >
      <div className="autumic-intro__grain" aria-hidden="true" />
      <div className="autumic-intro__light" aria-hidden="true" />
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
      </div>
      <div className="autumic-intro__footer" aria-hidden="true">
        <span>INTELLIGENT SYSTEMS</span>
        <span className="autumic-intro__progress">
          <i />
        </span>
        <span>EXCEPTIONAL OPERATIONS</span>
      </div>
      <button className="autumic-intro__skip" type="button" onClick={skip}>
        Skip intro <span aria-hidden="true">↗</span>
      </button>
    </div>
  );
}
