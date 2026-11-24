"use client";

// "Install app" — installs the site as a Progressive Web App using the browser's own install prompt
// (Chrome / Edge / Samsung Internet on Android & desktop). iPhone/iPad Safari has no prompt, so we show
// the two-step "Add to Home Screen" instructions instead. Hidden once the app is installed / running standalone.
// The `beforeinstallprompt` event is captured early by INSTALL_CAPTURE_SCRIPT (lib/install.js, in the root layout).

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";
import { SITE } from "@/data/site";

function detect() {
  if (typeof window === "undefined") return { ready: false };
  const ua = navigator.userAgent || "";
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone === true;
  return { ready: true, ios, installed: standalone || !!window.__appInstalled, canPrompt: !!window.__bip };
}

export function useInstallApp() {
  const [s, setS] = useState({ ready: false });
  useEffect(() => {
    const update = () => setS(detect());
    update();
    window.addEventListener("bip-ready", update);
    return () => window.removeEventListener("bip-ready", update);
  }, []);
  const prompt = async () => {
    const e = window.__bip;
    if (!e) return false;
    e.prompt();
    const choice = await e.userChoice.catch(() => null);
    window.__bip = null; // a prompt can only be used once
    if (choice?.outcome === "accepted") window.__appInstalled = true;
    setS(detect());
    return true;
  };
  return { ...s, prompt };
}

function HowToModal({ ios, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return createPortal(
    <div className="install-modal" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={onClose}>
      <div className="install-card" onClick={(e) => e.stopPropagation()}>
        <button className="install-x" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button>
        <img src="/icon-maskable-192.png" alt="" width="64" height="64" style={{ borderRadius: 16 }} />
        <h3 id="install-title">Install the {SITE.name} app</h3>
        <p className="muted" style={{ marginTop: 0 }}>Opens full-screen from your home screen — browse stock, track orders and reorder in one tap.</p>
        {ios ? (
          <ol className="install-steps">
            <li>Tap the <b>Share</b> button <span className="ios-share" aria-hidden="true">⬆︎</span> at the bottom of Safari.</li>
            <li>Scroll and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li>
          </ol>
        ) : (
          <ol className="install-steps">
            <li>Open your browser menu <b>⋮</b> (top-right in Chrome / Edge).</li>
            <li>Tap <b>Install app</b> or <b>Add to Home screen</b>, then confirm.</li>
          </ol>
        )}
        <button className="btn btn-primary btn-block" onClick={onClose}>Got it</button>
      </div>
    </div>,
    document.body
  );
}

/** variant: "link" (top strip), "button" (footer / pages), "drawer" (mobile menu card) */
export default function InstallApp({ variant = "button", className = "" }) {
  const app = useInstallApp();
  const [howTo, setHowTo] = useState(false);
  if (!app.ready || app.installed) return null;

  const onClick = async () => { if (!(await app.prompt())) setHowTo(true); };
  const modal = howTo && <HowToModal ios={app.ios} onClose={() => setHowTo(false)} />;

  if (variant === "link") return <><button type="button" className={`install-link ${className}`} onClick={onClick}><Icon name="download" size={13} /> Get the app</button>{modal}</>;
  if (variant === "drawer") return (
    <>
      <button type="button" className={`install-drawer ${className}`} onClick={onClick}>
        <img src="/icon-maskable-192.png" alt="" width="40" height="40" />
        <span><b>Install the app</b><small>Faster shopping from your home screen</small></span>
        <Icon name="download" size={18} />
      </button>
      {modal}
    </>
  );
  return <><button type="button" className={`btn btn-primary ${className}`} onClick={onClick}><Icon name="download" size={17} /> Install app</button>{modal}</>;
}
