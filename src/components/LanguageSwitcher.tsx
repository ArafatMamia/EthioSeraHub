"use client";

import { useEffect, useRef } from "react";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n";
import { useI18n } from "./LanguageProvider";

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function onPointerDown(event: MouseEvent | TouchEvent) {
      const details = ref.current;
      if (details && !details.contains(event.target as Node)) details.open = false;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") ref.current?.removeAttribute("open");
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <details ref={ref} className="relative shrink-0">
      <summary
        aria-label={t.language.label}
        title={t.language.label}
        className="inline-flex h-9 cursor-pointer list-none items-center gap-1 rounded-lg border px-2 text-xs font-semibold uppercase"
        style={{ borderColor: "var(--border)", color: "var(--fg)" }}
      >
        <span aria-hidden className="text-sm">
          🌐
        </span>
        {locale}
      </summary>
      <div
        role="menu"
        aria-label={t.language.label}
        className="absolute right-0 z-40 mt-2 w-44 overflow-hidden rounded-xl border py-1 shadow-lg"
        style={{ borderColor: "var(--border)", background: "var(--bg-elev)" }}
      >
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            role="menuitemradio"
            aria-checked={code === locale}
            lang={code}
            onClick={() => {
              setLocale(code);
              ref.current?.removeAttribute("open");
            }}
            className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition ${
              code === locale
                ? "font-medium"
                : "hover:opacity-80"
            }`}
            style={{ color: code === locale ? "var(--primary)" : "var(--fg)" }}
          >
            <span>{LOCALE_LABELS[code].native}</span>
            <span className="text-[10px] uppercase tracking-wide opacity-60">{code}</span>
          </button>
        ))}
      </div>
    </details>
  );
}