import Link from "next/link";
import { botConfigured } from "@/lib/telegram/api";
import { groupChatId } from "@/lib/telegram/group";
import SubmitForm from "./SubmitForm";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Post a Job",
  description: "Post a job vacancy on EthioSeraHub for free. Reach Ethiopian job seekers across the web and Telegram.",
  alternates: { canonical: "/submit" },
};
export const dynamic = "force-dynamic";

export default function SubmitPage() {
  const connected = botConfigured() && Boolean(groupChatId());

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <main className="w-full pt-24 bg-background min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant mb-space-sm">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">home</span>
              <span>Home</span>
            </Link>
            <span className="text-outline-variant">/</span>
            <span className="text-primary font-semibold">Post a Job</span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-primary-container mb-3 font-label-sm text-label-sm">
            <span className="w-2 h-2 rounded-full bg-secondary-container animate-ping" />
            <span>COMMUNITY SUBMISSIONS</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-extrabold tracking-tight">Post a job or opportunity</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-2xl">
            Share a vacancy, internship, scholarship, tender or call for applications. Your post goes to the EthioSeraHub
            review group on Telegram and appears on the site so job seekers can find it.
          </p>

          <SubmitForm connected={connected} />
        </div>
      </main>
    </div>
  );
}
