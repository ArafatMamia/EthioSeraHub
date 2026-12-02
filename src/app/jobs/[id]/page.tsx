import { notFound } from "next/navigation";
import { getJobs } from "@/lib/store";
import { countdownLabel } from "@/data/jobs";
import JobDetailClient from "./JobDetailClient";

export default async function JobDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jobs = getJobs();
  const job = jobs.find((j) => j.id === id);
  if (!job) notFound();
  const similar = jobs.filter((j) => j.category === job.category && j.id !== job.id).slice(0, 2);
  // Computed on the server so the countdown cannot mismatch during hydration.
  return <JobDetailClient job={job} similar={similar} timeLeft={countdownLabel(job.deadline)} />;
}