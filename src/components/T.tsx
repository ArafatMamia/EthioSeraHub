"use client";

import { format } from "@/lib/i18n";
import { useI18n } from "./LanguageProvider";

export default function T({
  k,
  vars,
}: {
  k: string;
  vars?: Record<string, string | number>;
}) {
  const { t } = useI18n();
  const value = k
    .split(".")
    .reduce<unknown>(
      (node, key) =>
        node && typeof node === "object" ? (node as Record<string, unknown>)[key] : undefined,
      t,
    );

  if (typeof value !== "string") return null;
  return <>{format(value, vars)}</>;
}