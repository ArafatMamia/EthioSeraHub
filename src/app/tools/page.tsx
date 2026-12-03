import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Free Online Tools for Ethiopians",
  description: "A directory of free online tools for Ethiopian job seekers, students, employers and developers, provided by HULUM.",
  alternates: { canonical: "/tools" },
};

type Tool = { name: string; description: string; url: string };
type Category = { name: string; description: string; count: number; url: string; icon: string };

const HULUM = "https://hulum-everthing.netlify.app";

const jobSeekerTools: Tool[] = [
  { name: "CV Builder", description: "Build a CV and download it as a printable PDF.", url: `${HULUM}/tools/cv-builder` },
  { name: "Cover Letter Generator", description: "Generate a cover letter from a job advert.", url: `${HULUM}/tools/cover-letter-generator` },
  { name: "Interview Preparation", description: "Common questions with answer frameworks and STAR structure.", url: `${HULUM}/tools/interview-preparation` },
  { name: "Merge PDF", description: "Combine several PDFs into one document.", url: `${HULUM}/tools/pdf-merger` },
  { name: "Compress PDF", description: "Shrink a PDF before sending it.", url: `${HULUM}/tools/pdf-compressor` },
  { name: "PDF to Images", description: "Export PDF pages as PNG or JPG images.", url: `${HULUM}/tools/pdf-to-images` },
  { name: "Images to PDF", description: "Combine photos and scans into a single PDF.", url: `${HULUM}/tools/images-to-pdf` },
  { name: "Organize PDF Pages", description: "Reorder or delete PDF pages.", url: `${HULUM}/tools/pdf-organizer` },
  { name: "Image Resizer", description: "Resize an image to exact dimensions or a percentage.", url: `${HULUM}/tools/image-resizer` },
  { name: "Image Compressor", description: "Shrink JPG, PNG and WebP images.", url: `${HULUM}/tools/image-compressor` },
  { name: "OCR Image to Text", description: "Read text from a photo, scan or screenshot.", url: `${HULUM}/tools/ocr-image-to-text` },
  { name: "Clean Copied Text", description: "Tidy text pasted from a PDF or email.", url: `${HULUM}/tools/clean-copied-text` },
  { name: "GPA & CGPA Calculator", description: "Compute semester GPA and cumulative CGPA.", url: `${HULUM}/tools/gpa-calculator` },
  { name: "Ethiopian Salary Tax Calculator", description: "Income tax, pension and take-home pay from a gross salary.", url: `${HULUM}/tools/salary-tax-calculator` },
  { name: "Percentage Calculator", description: "Percent of a number, percent change and ratios.", url: `${HULUM}/tools/percentage-calculator` },
  { name: "Amharic Typing Tools", description: "Type Amharic with a transliteration keyboard.", url: `${HULUM}/tools/amharic-typing` },
  { name: "Afaan Oromoo Typing Tools", description: "Type Afaan Oromoo with the right diacritics.", url: `${HULUM}/tools/afaan-oromoo-typing` },
  { name: "Word Counter", description: "Count words, characters, sentences and reading time.", url: `${HULUM}/tools/word-counter` },
];

const employerTools: Tool[] = [
  { name: "Invoice Generator", description: "Create a professional invoice and save it as a PDF.", url: `${HULUM}/tools/invoice-generator` },
  { name: "Receipt Generator", description: "Simple receipts for cash sales.", url: `${HULUM}/tools/receipt-generator` },
  { name: "Quotation Generator", description: "Quotes with line items, validity and terms.", url: `${HULUM}/tools/quotation-generator` },
  { name: "QR Code Generator", description: "Turn any text or link into a downloadable QR code.", url: `${HULUM}/tools/qr-generator` },
  { name: "Wi-Fi QR Generator", description: "A QR code that joins guests to your Wi-Fi.", url: `${HULUM}/tools/wifi-qr` },
  { name: "Website QR Generator", description: "QR codes for a website or landing page.", url: `${HULUM}/tools/website-qr` },
  { name: "Contact QR Generator", description: "A vCard QR code for contact details.", url: `${HULUM}/tools/contact-qr` },
  { name: "Business Card QR", description: "QR codes for printed business cards.", url: `${HULUM}/tools/business-card-qr` },
  { name: "Barcode Generator", description: "Code 39 barcodes downloaded as SVG.", url: `${HULUM}/tools/barcode-generator` },
  { name: "VAT Calculator", description: "Add VAT to a price or take it out of an inclusive total.", url: `${HULUM}/tools/vat-calculator` },
  { name: "Profit Margin Calculator", description: "Margin and markup from cost and selling price.", url: `${HULUM}/tools/profit-margin-calculator` },
  { name: "Commission Calculator", description: "Sales commission from a rate, with optional tiering.", url: `${HULUM}/tools/commission-calculator` },
];

const studentTools: Tool[] = [
  { name: "GPA & CGPA Calculator", description: "Compute semester GPA and cumulative CGPA.", url: `${HULUM}/tools/gpa-calculator` },
  { name: "CGPA Calculator", description: "Combine several semesters into one cumulative average.", url: `${HULUM}/tools/cgpa-calculator` },
  { name: "Grade Calculator", description: "Weighted grade from assignments, quizzes and exams.", url: `${HULUM}/tools/grade-calculator` },
  { name: "Typing Speed Test", description: "Measure words per minute and accuracy.", url: `${HULUM}/tools/typing-speed-test` },
  { name: "Ethiopian ⇄ Gregorian Converter", description: "Convert any date between the two calendars.", url: `${HULUM}/tools/ethiopian-calendar` },
  { name: "Ethiopian Holidays", description: "Ethiopian public holidays with Gregorian dates.", url: `${HULUM}/tools/ethiopian-holidays` },
  { name: "Date Difference Calculator", description: "Days, weeks and months between two dates.", url: `${HULUM}/tools/date-difference` },
  { name: "Event Countdown", description: "Countdown to an exam, wedding or deadline.", url: `${HULUM}/tools/event-countdown` },
  { name: "Working Days Calculator", description: "Business days between two dates, skipping weekends.", url: `${HULUM}/tools/working-days` },
  { name: "World Clock", description: "Current time in Addis Ababa and other cities.", url: `${HULUM}/tools/world-clock` },
  { name: "OCR Image to Text", description: "Read text from a photo, scan or screenshot.", url: `${HULUM}/tools/ocr-image-to-text` },
  { name: "Clean Copied Text", description: "Tidy text pasted from a PDF or email.", url: `${HULUM}/tools/clean-copied-text` },
  { name: "Citation Generator", description: "APA, MLA and Harvard references.", url: `${HULUM}/tools/citation-generator` },
  { name: "Study Timetable Generator", description: "Build a revision schedule around exam dates.", url: `${HULUM}/tools/study-timetable` },
];

const developerTools: Tool[] = [
  { name: "JSON Formatter & Validator", description: "Format or minify JSON and validate syntax.", url: `${HULUM}/tools/json-formatter` },
  { name: "Regex Tester", description: "Test a regular expression against your own text.", url: `${HULUM}/tools/regex-tester` },
  { name: "Base64 Encoder & Decoder", description: "Encode text as Base64 or decode it back.", url: `${HULUM}/tools/base64-converter` },
  { name: "UUID Generator", description: "Generate random version 4 UUIDs in bulk.", url: `${HULUM}/tools/uuid-generator` },
  { name: "Unix Timestamp Converter", description: "Convert Unix timestamps to dates and back.", url: `${HULUM}/tools/unix-timestamp` },
  { name: "Text Diff Checker", description: "Compare two blocks of text line by line.", url: `${HULUM}/tools/text-diff` },
  { name: "HTML/CSS/JS Minifier", description: "Strip comments and needless whitespace.", url: `${HULUM}/tools/code-minifier` },
  { name: "HTML Entity Encoder & Decoder", description: "Escape or unescape HTML entities.", url: `${HULUM}/tools/html-entities` },
  { name: "IP Address Lookup", description: "Find your public IP and related details.", url: `${HULUM}/tools/ip-lookup` },
  { name: "Website Uptime Checker", description: "Check whether a site is responding right now.", url: `${HULUM}/tools/uptime-checker` },
  { name: "Internet Speed Test", description: "Measure download throughput of your connection.", url: `${HULUM}/tools/speed-test` },
  { name: "Secure Password Generator", description: "Strong random passwords with a strength estimate.", url: `${HULUM}/tools/password-generator` },
  { name: "SHA-256 Hash Generator", description: "Hash text with SHA-256 and other SHA variants.", url: `${HULUM}/tools/sha256-generator` },
];

const categories: Category[] = [
  { name: "PDF & Document Tools", description: "Merge, split, compress, organise, watermark and convert PDFs.", count: 16, url: `${HULUM}/categories/document-tools`, icon: "description" },
  { name: "Calculators & Finance", description: "Salary tax, VAT, loans, interest, discounts and currency conversion.", count: 13, url: `${HULUM}/categories/calculators-finance`, icon: "calculate" },
  { name: "Ethiopian Calendar & Time", description: "Ethiopian and Gregorian conversion, holidays, countdowns and world clocks.", count: 6, url: `${HULUM}/categories/ethiopian-calendar`, icon: "calendar_month" },
  { name: "Image & Design Tools", description: "Compress, resize and convert images without uploading them.", count: 7, url: `${HULUM}/categories/image-design`, icon: "image" },
  { name: "QR & Barcode Tools", description: "Generate QR codes for links, Wi-Fi, contacts and payments.", count: 7, url: `${HULUM}/categories/qr-barcode`, icon: "qr_code" },
  { name: "Education & Students", description: "GPA, grades, typing speed and study helpers.", count: 8, url: `${HULUM}/categories/education`, icon: "school" },
  { name: "Internet & Network Tools", description: "Lookups and diagnostics for everyday networking.", count: 3, url: `${HULUM}/categories/internet-network`, icon: "wifi" },
  { name: "Cybersecurity & Privacy Tools", description: "Password strength, passphrases, hashing and encryption.", count: 7, url: `${HULUM}/categories/security-privacy`, icon: "security" },
  { name: "Developer & Web Tools", description: "JSON, regex, Base64, UUID, timestamps and minification.", count: 8, url: `${HULUM}/categories/developer-web`, icon: "code" },
  { name: "Jobs & Career", description: "CV building, cover letters, salary estimates and interview practice.", count: 5, url: `${HULUM}/categories/jobs-career`, icon: "work" },
  { name: "Language & Text", description: "Amharic, Afaan Oromoo and Geez typing, counters and text utilities.", count: 9, url: `${HULUM}/categories/language-text`, icon: "translate" },
  { name: "Business Tools", description: "Invoices, receipts, quotations, margins and expense tracking.", count: 8, url: `${HULUM}/categories/business-tools`, icon: "storefront" },
  { name: "OCR & Document Utilities", description: "Read text out of images and PDFs and tidy pasted copy.", count: 4, url: `${HULUM}/categories/ocr-documents`, icon: "document_scanner" },
];

function ToolCard({ tool }: { tool: Tool }) {
  return (
    <a
      href={tool.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
      style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-on-surface">{tool.name}</h3>
        <span className="material-symbols-outlined text-outline text-[18px]">open_in_new</span>
      </div>
      <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>{tool.description}</p>
      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
        Open on HULUM <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
      </span>
    </a>
  );
}

function Section({ title, description, tools }: { title: string; description: string; tools: Tool[] }) {
  return (
    <section className="py-8">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-on-surface">{title}</h2>
        <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => <ToolCard key={t.url} tool={t} />)}
      </div>
    </section>
  );
}

export default function ToolsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold mb-3">Free Online Tools for Ethiopians</h1>
        <p className="mb-4" style={{ color: "var(--muted)" }}>
          EthioSeraHub recommends free productivity tools that can help with job applications, documents, calculations, study and development. These tools are provided by HULUM, an independent online tools platform.
        </p>
        <p className="mb-4" style={{ color: "var(--muted)" }}>
          <strong>These tools are provided by HULUM, an independent online tools platform. You will be redirected to HULUM when you select a tool.</strong>
        </p>
        <p className="mb-6" style={{ color: "var(--muted)" }}>
          EthioSeraHub and HULUM are separate products. EthioSeraHub does not host, operate or store data for these tools. Most HULUM tools run in your browser and do not upload files.
        </p>
        <a
          href={HULUM}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold text-on-primary"
          style={{ background: "var(--primary)" }}
        >
          Browse all HULUM tools <span className="material-symbols-outlined text-[18px]">open_in_new</span>
        </a>
      </header>

      <Section title="For job seekers" description="CV, document, PDF, image, OCR, calculator and language tools useful when applying for work." tools={jobSeekerTools} />
      <Section title="For employers" description="Invoicing, receipts, quotations, QR codes and finance calculators for small businesses." tools={employerTools} />
      <Section title="For students" description="GPA, calendar, typing, PDF, OCR and study tools." tools={studentTools} />
      <Section title="For developers" description="JSON, regex, encoding, UUID, timestamp and network utilities." tools={developerTools} />

      <section className="py-8">
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-on-surface">Browse HULUM categories</h2>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            Category links open the full tool lists on HULUM, including tools not listed above.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <a
              key={c.url}
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
              style={{ background: "var(--bg-elev)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">{c.icon}</span>
                  <h3 className="font-semibold text-on-surface">{c.name}</h3>
                </div>
                <span className="rounded-full px-2 py-0.5 text-xs font-semibold" style={{ background: "var(--primary-soft)", color: "var(--primary)" }}>
                  {c.count} tools
                </span>
              </div>
              <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>{c.description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Explore tools <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <p className="mt-8">
        <Link href="/" className="text-primary hover:underline">← Back home</Link>
      </p>
    </main>
  );
}