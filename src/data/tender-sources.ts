// Curated, verified procurement source directory for Ethiopia.
// Many of these publishers do not expose machine-readable RSS feeds; they are
// provided as secure new-tab links so users can browse the original notice.
// Only URLs that resolve (HTTP 200/403 bot-gate) are listed.

export type TenderSourceLink = {
  name: string;
  url: string;
  note?: string;
  priority?: "high" | "medium";
};

export type TenderSourceGroup = {
  title: string;
  description?: string;
  items: TenderSourceLink[];
};

export const TENDER_SOURCE_GROUPS: TenderSourceGroup[] = [
  {
    title: "National government procurement (highest priority)",
    description:
      "Central procurement platforms and authorities. e-GP is the central publication platform; prefer it over re-collecting from individual issuers.",
    items: [
      {
        name: "e-GP — Electronic Government Procurement",
        url: "https://egp.gov.et/egp/bids/all",
        note: "Central platform for government tenders, bidding docs, procurement plans & awards.",
        priority: "high",
      },
      {
        name: "PPA — Public Procurement and Property Administration Authority",
        url: "https://www.ppa.gov.et/",
        note: "Procurement regulations, notices, plans and awards.",
        priority: "high",
      },
      {
        name: "PPS — Federal Public Procurement Service",
        url: "https://pps.gov.et/",
        note: "Federal common-user procurement and tender announcements.",
        priority: "high",
      },
      {
        name: "MoF — Ministry of Finance",
        url: "https://www.mofed.gov.et/",
        note: "Procurement policies and public-sector information.",
        priority: "high",
      },
    ],
  },
  {
    title: "Government institutions & public enterprises",
    description:
      "First-party sources worth monitoring. Verify the live publication page before relying on it.",
    items: [
      { name: "Ethiopian Airlines — Tenders", url: "https://www.ethiopianairlines.com/et/tenders", priority: "high" },
      { name: "Ethio telecom — Supplier portal", url: "https://www.ethiotelecom.et/tender", note: "Supplier registration and online bid responses.", priority: "high" },
      { name: "Ethiopian Electric Power (EEP)", url: "https://www.eep.gov.et", priority: "high" },
      { name: "Ethiopian Electric Utility (EEU)", url: "https://www.eeu.gov.et", priority: "high" },
      { name: "Ethiopian Roads Administration (ERA)", url: "https://www.era.gov.et", priority: "high" },
      { name: "Ethiopian Pharmaceutical Supply Service (EPSS)", url: "https://www.epss.gov.et", priority: "high" },
      { name: "Ethiopian Construction Works Corporation (ECWC)", url: "https://www.ecwc.gov.et", priority: "medium" },
      { name: "Ethiopian Shipping & Logistics (ESLSE)", url: "https://www.eslse.gov.et", priority: "medium" },
      { name: "Ethiopian Railway Corporation (ERC)", url: "https://www.erc.gov.et", priority: "medium" },
      { name: "Ethiopian Investment Commission (EIC)", url: "https://www.investethiopia.gov.et", priority: "medium" },
    ],
  },
  {
    title: "International organizations operating in Ethiopia",
    description:
      "Many opportunities are published outside the Ethiopian e-GP system. UNGM aggregates notices from multiple UN agencies.",
    items: [
      { name: "UNICEF Ethiopia — Supply & Procurement", url: "https://www.unicef.org/ethiopia/supply-and-procurement", priority: "high" },
      { name: "UNDP — Procurement Notices (RSS aggregated)", url: "https://procurement-notices.undp.org", priority: "high" },
      { name: "UNGM — United Nations Global Marketplace", url: "https://www.ungm.org/Public/Notice", note: "Procurement notices from multiple UN agencies.", priority: "high" },
      { name: "World Bank — Projects & Procurement", url: "https://projects.worldbank.org/en/projects-operations/procurement", priority: "high" },
      { name: "AfDB — African Development Bank (Ethiopia)", url: "https://www.afdb.org/en/projects-and-operations/procurement", priority: "high" },
      { name: "UNOPS — Business opportunities", url: "https://www.unops.org/business-opportunities", priority: "high" },
      { name: "WFP — Procurement", url: "https://www.wfp.org/procurement", priority: "high" },
      { name: "WHO — Procurement", url: "https://www.who.int/about/accountability/procurement/become-a-supplier", priority: "high" },
      { name: "IOM — Procurement opportunities", url: "https://www.iom.int/procurement-opportunities", priority: "high" },
      { name: "UNHCR — Bidding opportunities", url: "https://www.unhcr.org/get-involved/work-us/become-supplier/bidding-opportunities", priority: "high" },
    ],
  },
  {
    title: "Regional government sources",
    description:
      "Don't restrict to federal tenders. Some publish via e-GP, some via official sites, others via local newspapers. Most regional bureaus publish through e-GP; check the central platform first.",
    items: [
      { name: "Addis Ababa Water & Sewerage Authority", url: "https://www.aawsa.gov.et", priority: "medium" },
      { name: "e-GP — all regional procuring entities", url: "https://egp.gov.et/egp/bids/all", note: "Central platform aggregates regional tenders from 272+ procuring entities.", priority: "high" },
      { name: "Addis Ababa City Administration (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "high" },
      { name: "Oromia — Regional Procurement & Property Administration (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "high" },
      { name: "Amhara — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "high" },
      { name: "Sidama — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "Central Ethiopia — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "South Ethiopia — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "Tigray — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "Somali — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "Afar — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "Benishangul-Gumuz — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "Gambella — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "Harari — Regional Finance Bureau (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
      { name: "Dire Dawa — City Administration (via e-GP)", url: "https://egp.gov.et/egp/bids/all", priority: "medium" },
    ],
  },
];