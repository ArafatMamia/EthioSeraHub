"use client";

import { Download, X } from "lucide-react";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "ethioserahub.pwa-install-dismissed";
const DISMISS_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

export default function InstallAppPopup() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [visible, setVisible] = useState(false);
  const [shown, setShown] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
      return;
    }

    try {
      const raw = window.localStorage.getItem(DISMISS_KEY);
      if (raw) {
        const ts = Number(raw);
        if (!Number.isNaN(ts) && Date.now() - ts < DISMISS_TTL) {
          return;
        }
      }
    } catch {
      /* ignore */
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setShown(false);
      setTimeout(() => setVisible(false), 300);
      try {
        window.localStorage.removeItem(DISMISS_KEY);
      } catch {
        /* ignore */
      }
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    const ua = navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua);
    const safari = /safari/.test(ua) && !/chrome|crios|fxios/.test(ua);
    if (ios && safari) setIsIOS(true);

    const timer = window.setTimeout(() => setVisible(true), 2500);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.clearTimeout(timer);
    };
  }, []);

  // Drive enter animation when becoming visible.
  useEffect(() => {
    if (visible) {
      const raf = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(raf);
    }
    setShown(false);
  }, [visible]);

  const dismiss = () => {
    setShown(false);
    setTimeout(() => setVisible(false), 300);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  };

  const handleInstall = async () => {
    if (deferred) {
      try {
        await deferred.prompt();
        const choice = await deferred.userChoice;
        if (choice.outcome === "accepted") {
          setInstalled(true);
          setShown(false);
          setTimeout(() => setVisible(false), 300);
        }
      } catch {
        /* ignore */
      } finally {
        setDeferred(null);
      }
      return;
    }
    setShowHint((v) => !v);
  };

  if (installed || !visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Install app"
      className="fixed left-0 right-0 top-16 z-30 flex justify-center px-4 pt-3"
      style={{ pointerEvents: "none" }}
    >
      <div
        className={
          "pointer-events-auto w-full max-w-md rounded-xl border shadow-lg transition-all duration-300 ease-out " +
          (shown ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0")
        }
        style={{ borderColor: "var(--border)", background: "var(--bg-elev)", color: "var(--fg)" }}
      >
        <div className="flex items-start gap-3 p-3">
          <span
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ background: "var(--primary)" }}
            aria-hidden
          >
            EH
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Install EthioSeraHub</p>
            <p className="mt-0.5 text-xs opacity-80">
              Add to your home screen for faster access and offline use.
            </p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ background: "var(--primary)" }}
              >
                <Download size={14} />
                Install
              </button>
              <button
                type="button"
                onClick={dismiss}
                className="inline-flex h-8 items-center rounded-lg px-2 text-xs opacity-70 transition-opacity hover:opacity-100"
              >
                Not now
              </button>
            </div>
            {showHint && (
              <p className="mt-2 text-xs opacity-80">
                {isIOS
                  ? "On iPhone/iPad: tap Share, then \u201CAdd to Home Screen\u201D."
                  : "Use your browser menu (\u22EE) \u2192 \u201CInstall app\u201D or \u201CAdd to Home Screen\u201D."}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="shrink-0 rounded-md p-1 opacity-60 transition-opacity hover:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
