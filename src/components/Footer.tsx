import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t mt-16" style={{ borderColor: "var(--border)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-3">
        <div>
          <div className="font-bold text-lg">EthioSeraHub</div>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            Ethiopia-first jobs and news aggregator. Connecting you to opportunities and stories from original sources.
          </p>
        </div>
        <div>
          <div className="font-semibold mb-2">Explore</div>
          <ul className="space-y-1 text-sm" style={{ color: "var(--muted)" }}>
            <li>Jobs</li>
            <li>News</li>
            <li>Saved</li>
          </ul>
        </div>
        <div>
          <div className="font-semibold mb-2">Trust & Policy</div>
          <ul className="space-y-1 text-sm" style={{ color: "var(--muted)" }}>
            <li>Source transparency</li>
            <li>Report fake jobs</li>
            <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy policy</Link></li>
            <li><Link href="/terms" className="hover:text-primary transition-colors">Terms of service</Link></li>
          </ul>
        </div>
      </div>
      <div className="text-center text-xs py-4 border-t" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
        © 2026 EthioSeraHub. Content belongs to original publishers.
      </div>
    </footer>
  );
}
