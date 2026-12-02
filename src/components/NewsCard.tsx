import Link from "next/link";
import { Calendar, Globe } from "lucide-react";
import type { Article } from "@/data/news";

export default function NewsCard({ article, compact }: { article: Article; compact?: boolean }) {
  return (
    <Link href={`/news/${article.id}`} className="card overflow-hidden block hover:shadow-md transition-shadow">
      {article.image && (
        <div className="h-36 w-full overflow-hidden" style={{ background: "var(--primary-soft)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={article.image} alt={article.headline} className="h-full w-full object-cover" loading="lazy" />
        </div>
      )}
      <div className="p-4 text-left" dir="ltr">
        <div className="flex items-start gap-3">
          {!article.image && (
            <div className="h-12 w-12 rounded-xl shrink-0 flex items-center justify-center text-white font-bold text-xs" style={{ background: "linear-gradient(135deg, var(--eth-green), var(--eth-yellow))" }}>
              {(article.publisher || "?").slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {article.topStory && <span className="badge">Top Story</span>}
              {article.trending && <span className="badge">Trending</span>}
            </div>
            <h3 className={`font-semibold ${compact ? "text-sm" : "text-base"} line-clamp-2`}>{article.headline}</h3>
            {!compact && <p className="text-sm mt-1 line-clamp-2" style={{ color: "var(--muted)" }}>{article.summary}</p>}
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs" style={{ color: "var(--muted)" }}>
              <span className="font-medium">{article.publisher}</span>
              <span className="inline-flex items-center gap-1"><Calendar size={12} /> {article.published}</span>
              <span className="inline-flex items-center gap-1"><Globe size={12} /> {article.language}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}