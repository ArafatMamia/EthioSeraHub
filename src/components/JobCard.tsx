import Link from "next/link";
import { MapPin, Clock, Briefcase, CheckCircle2 } from "lucide-react";
import { jobEmployer, jobSourceLabel, jobSummary, countdownLabel, type Job } from "@/data/jobs";
import Countdown from "@/components/Countdown";

export default function JobCard({ job }: { job: Job }) {
  const summary = jobSummary(job);
  const timeLeft = countdownLabel(job.deadline);
  const employer = jobEmployer(job);
  const source = jobSourceLabel(job);
  return (
    <Link href={`/jobs/${job.id}`} className="card p-4 block hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 text-left" dir="ltr">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-base truncate">{job.title}</h3>
            {job.trending && <span className="badge">Trending</span>}
            {job.verified && <CheckCircle2 size={14} style={{ color: "var(--primary)" }} />}
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">
              {job.listingOrigin === "submitted" || job.source === "EthioSeraHub Submissions"
                ? "Directly submitted"
                : "Sourced from external platform"}
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">
              {job.employerVerified ? "Employer verified" : "Employer unverified"}
            </span>
          </div>
          <p className="text-sm mt-0.5" style={{ color: "var(--muted)" }}>
            {employer || "Employer not stated"}
            {source && <span className="opacity-70"> · via {source}</span>}
          </p>
          {summary && (
            <p className="text-sm mt-1.5 line-clamp-2 leading-snug" style={{ color: "var(--muted)" }}>
              {summary}
            </p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs" style={{ color: "var(--muted)" }}>
            <span className="inline-flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
            <span className="inline-flex items-center gap-1"><Briefcase size={12} /> {job.employmentType}</span>
            {timeLeft && (
              <span className="inline-flex items-center gap-1">
                <Clock size={12} /> <Countdown deadline={job.deadline} initial={timeLeft} />
              </span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            <span className="badge">{job.category}</span>
            <span className="badge">{job.experience}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
