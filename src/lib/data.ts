// ============================================================
// RFP Intelligence — Demo Data
// All data is baked in. No backend needed.
// ============================================================

export type RiskBand = "Green" | "Amber" | "Red";
export type FindingStatus = "Found" | "Silent" | "Absent";
export type ReviewStatus = "Pending" | "Confirmed" | "Corrected" | "Rejected";

export interface Customer {
  id: string;
  name: string;
  country: string;
  avgRisk: number;
  rfpCount: number;
  band: RiskBand;
}

export interface DimensionFinding {
  dimensionId: string;
  dimensionName: string;
  extractedValue: string;
  verbatimSource: string;
  pageRef: string;
  confidence: number;
  status: FindingStatus;
  subScore: number;
  band: RiskBand;
  isKnockout: boolean;
  knockoutReason?: string;
  companyStandard?: string;
  deviation?: string;
  reviewStatus: ReviewStatus;
}

export interface RFP {
  id: string;
  customerId: string;
  customerName: string;
  project: string;
  projectType: string;
  compositeScore: number;
  band: RiskBand;
  status: string;
  date: string;
  documentCount: number;
  pageCount: number;
  language: string;
  contractValue: string;
  findings: DimensionFinding[];
  sourceDocumentTitle: string;
}

export interface MasterDataRecord {
  id: string;
  rfpId: string;
  customerName: string;
  project: string;
  field: string;
  value: string;
  source: string;
  pageRef: string;
  confidence: number;
  validationStatus: "Validated" | "Fuzzy" | "Conflict";
}

// ============================================================
// Customers
// ============================================================
export const customers: Customer[] = [
  { id: "skanska", name: "Skanska", country: "Sweden", avgRisk: 78, rfpCount: 12, band: "Green" },
  { id: "ncc", name: "NCC", country: "Sweden", avgRisk: 42, rfpCount: 9, band: "Red" },
  { id: "peab", name: "Peab", country: "Sweden", avgRisk: 65, rfpCount: 8, band: "Amber" },
  { id: "hochtief", name: "HOCHTIEF", country: "Germany", avgRisk: 71, rfpCount: 7, band: "Green" },
  { id: "implenia", name: "Implenia", country: "Switzerland", avgRisk: 58, rfpCount: 6, band: "Amber" },
  { id: "aarsleff", name: "Aarsleff", country: "Denmark", avgRisk: 74, rfpCount: 5, band: "Green" },
];

// ============================================================
// Dimension definitions
// ============================================================
export const dimensions = [
  { id: "D1", name: "Payment Terms", weight: 12 },
  { id: "D2", name: "Liquidated Damages", weight: 15 },
  { id: "D3", name: "Liability & Indemnification", weight: 15 },
  { id: "D4", name: "Warranty / Defect Liability", weight: 8 },
  { id: "D5", name: "Scope & Change Orders", weight: 10 },
  { id: "D6", name: "Price Adjustment", weight: 8 },
  { id: "D7", name: "Termination", weight: 10 },
  { id: "D8", name: "Securities", weight: 5 },
  { id: "D9", name: "Insurance", weight: 4 },
  { id: "D10", name: "Schedule & Site Risk", weight: 5 },
  { id: "D11", name: "Dispute Resolution", weight: 4 },
  { id: "D12", name: "Acceptance & Handover", weight: 4 },
];

// ============================================================
// Hero RFP 1: Skanska — Green (Score 78)
// ============================================================
const skanskaFindings: DimensionFinding[] = [
  {
    dimensionId: "D1", dimensionName: "Payment Terms",
    extractedValue: "Net 45 days from approved invoice per AB 04 §6.8. Retention 5%, released at final acceptance.",
    verbatimSource: "Betalning ska ske inom 45 dagar från godkänd faktura i enlighet med AB 04 §6.8. Innehållen summa om 5% av kontraktssumman frigörs vid slutbesiktning.",
    pageRef: "Main RFP, p.12 §6.8", confidence: 97, status: "Found", subScore: 70, band: "Green",
    isKnockout: false, companyStandard: "Net 30 days, 5% retention", deviation: "Payment 15 days longer than standard", reviewStatus: "Confirmed",
  },
  {
    dimensionId: "D2", dimensionName: "Liquidated Damages",
    extractedValue: "LD rate 1% per commenced week of delay, capped at 10% of contract value. 14-day grace period.",
    verbatimSource: "Vite om 1% av kontraktssumman per påbörjad veckas försening, dock högst 10% av kontraktssumman. En frist om 14 kalenderdagar medges innan vite börjar löpa.",
    pageRef: "T&C Annex, p.4 §3.2", confidence: 99, status: "Found", subScore: 75, band: "Green",
    isKnockout: false, companyStandard: "LD cap 10%, grace 7 days", deviation: "Grace period exceeds standard (favorable)", reviewStatus: "Confirmed",
  },
  {
    dimensionId: "D3", dimensionName: "Liability & Indemnification",
    extractedValue: "Liability capped at 100% of contract value. Consequential damages excluded. Standard indemnification for third-party claims.",
    verbatimSource: "Entreprenörens totala ansvar under detta avtal ska inte överstiga kontraktssumman. Ansvar för indirekt skada, inklusive utebliven vinst, är uteslutet.",
    pageRef: "T&C Annex, p.6 §5.1", confidence: 96, status: "Found", subScore: 80, band: "Green",
    isKnockout: false, companyStandard: "Liability cap 100%, no consequential", deviation: "Aligned with standard", reviewStatus: "Confirmed",
  },
  {
    dimensionId: "D4", dimensionName: "Warranty / Defect Liability",
    extractedValue: "24-month warranty from handover. Remedy obligation for defects reported within period. No warranty bond required.",
    verbatimSource: "Garantitiden är 24 månader räknat från godkänd slutbesiktning. Entreprenören ska avhjälpa fel som anmäls under garantitiden utan dröjsmål.",
    pageRef: "Main RFP, p.18 §9.1", confidence: 94, status: "Found", subScore: 85, band: "Green",
    isKnockout: false, companyStandard: "24 months, no bond", deviation: "Aligned with standard", reviewStatus: "Confirmed",
  },
  {
    dimensionId: "D5", dimensionName: "Scope & Change Orders",
    extractedValue: "Scope well-defined per technical specification. Change orders priced bilaterally per AB 04 ch.2. No unilateral change rights.",
    verbatimSource: "Ändrings- och tilläggsarbeten ska prissättas gemensamt enligt reglerna i AB 04 kap.2. Beställaren äger inte rätt att ensidigt ändra arbetenas omfattning utan överenskommelse.",
    pageRef: "Main RFP, p.8 §4.3", confidence: 92, status: "Found", subScore: 90, band: "Green",
    isKnockout: false, companyStandard: "Bilateral pricing, no unilateral changes", deviation: "Aligned with standard", reviewStatus: "Pending",
  },
  {
    dimensionId: "D6", dimensionName: "Price Adjustment",
    extractedValue: "Material cost indexation per SCB E84 index, adjusted quarterly. Fixed labor rates for 12 months.",
    verbatimSource: "Materialkostnader justeras kvartalsvis enligt SCB:s entreprenadindex E84. Arbetskostnader är fasta under de första 12 månaderna.",
    pageRef: "T&C Annex, p.8 §7.1", confidence: 88, status: "Found", subScore: 80, band: "Green",
    isKnockout: false, companyStandard: "Quarterly indexation, fixed labor 12mo", deviation: "Aligned with standard", reviewStatus: "Pending",
  },
  {
    dimensionId: "D7", dimensionName: "Termination",
    extractedValue: "Either party may terminate with 30 days notice. Compensation for work performed plus 5% margin on cancelled scope.",
    verbatimSource: "Part äger rätt att säga upp avtalet med 30 dagars varsel. Vid uppsägning ska entreprenören erhålla ersättning för utfört arbete samt 5% marginal på ej utförd del.",
    pageRef: "T&C Annex, p.10 §8.2", confidence: 91, status: "Found", subScore: 85, band: "Green",
    isKnockout: false, companyStandard: "30 days notice, compensation for performed work", deviation: "5% margin on cancelled scope (favorable)", reviewStatus: "Pending",
  },
  {
    dimensionId: "D8", dimensionName: "Securities",
    extractedValue: "Performance bond 10% of contract value. Bank guarantee acceptable.",
    verbatimSource: "Entreprenören ska ställa fullgörandegaranti om 10% av kontraktssumman i form av bankgaranti.",
    pageRef: "Main RFP, p.20 §10.1", confidence: 95, status: "Found", subScore: 70, band: "Green",
    isKnockout: false, companyStandard: "Performance bond max 10%", deviation: "Aligned with standard", reviewStatus: "Pending",
  },
  {
    dimensionId: "D9", dimensionName: "Insurance",
    extractedValue: "CAR insurance required. Professional liability SEK 50M per occurrence. Coverage verified by certificate.",
    verbatimSource: "Entreprenören ska teckna CAR-försäkring samt ansvarsförsäkring om minst 50 MSEK per skadefall.",
    pageRef: "Main RFP, p.21 §10.3", confidence: 89, status: "Found", subScore: 75, band: "Green",
    isKnockout: false, companyStandard: "CAR + liability SEK 50M", deviation: "Aligned with standard", reviewStatus: "Pending",
  },
  {
    dimensionId: "D10", dimensionName: "Schedule & Site Risk",
    extractedValue: "Completion deadline: 2025-03-15. Site access guaranteed from 2024-06-01. Force majeure per AB 04.",
    verbatimSource: "Slutdatum för entreprenaden är 2025-03-15. Tillträde till arbetsplatsen garanteras från 2024-06-01. Force majeure regleras enligt AB 04.",
    pageRef: "Technical Specification, p.3 §2.1", confidence: 93, status: "Found", subScore: 80, band: "Green",
    isKnockout: false, companyStandard: "Access guaranteed, force majeure per AB 04", deviation: "Aligned with standard", reviewStatus: "Pending",
  },
  {
    dimensionId: "D11", dimensionName: "Dispute Resolution",
    extractedValue: "Swedish law. Disputes resolved by arbitration under SCC rules. Lien rights preserved.",
    verbatimSource: "Svensk lag ska tillämpas. Tvister ska avgöras genom skiljeförfarande enligt SCC:s regler.",
    pageRef: "T&C Annex, p.14 §12.1", confidence: 98, status: "Found", subScore: 90, band: "Green",
    isKnockout: false, companyStandard: "Swedish law, SCC arbitration", deviation: "Aligned with standard", reviewStatus: "Pending",
  },
  {
    dimensionId: "D12", dimensionName: "Acceptance & Handover",
    extractedValue: "Final inspection per AB 04. Deemed acceptance after 14 days if no objection. Punch-list within 30 days.",
    verbatimSource: "Slutbesiktning genomförs enligt AB 04. Om beställaren inte framför invändningar inom 14 dagar anses entreprenaden godkänd.",
    pageRef: "Main RFP, p.22 §11.1", confidence: 90, status: "Found", subScore: 85, band: "Green",
    isKnockout: false, companyStandard: "AB 04 acceptance, 14-day deemed", deviation: "Aligned with standard", reviewStatus: "Pending",
  },
];

// ============================================================
// Hero RFP 2: NCC — Red (Score 34, 2 knockouts)
// ============================================================
const nccFindings: DimensionFinding[] = [
  {
    dimensionId: "D1", dimensionName: "Payment Terms",
    extractedValue: "Net 90 days from invoice receipt. No advance payment. Retention 10%, released 12 months after handover.",
    verbatimSource: "Payment shall be made within 90 days from receipt of invoice. A retention of 10% of each interim certificate shall be withheld and released 12 months after the date of taking over.",
    pageRef: "General Conditions, p.8 §14.7", confidence: 96, status: "Found", subScore: 25, band: "Red",
    isKnockout: false, companyStandard: "Net 30 days, 5% retention", deviation: "Payment 60 days longer than standard. Retention doubled. Release 12mo vs immediate.", reviewStatus: "Confirmed",
  },
  {
    dimensionId: "D2", dimensionName: "Liquidated Damages",
    extractedValue: "LD rate 2% per commenced week of delay. No cap stated. No grace period.",
    verbatimSource: "The Contractor shall pay liquidated damages at the rate of 2% of the Contract Price for each commenced week of delay. Liquidated damages shall commence from the date for completion without any grace period.",
    pageRef: "General Conditions, p.12 §8.7", confidence: 98, status: "Found", subScore: 5, band: "Red",
    isKnockout: true, knockoutReason: "Uncapped liquidated damages — no maximum stated. LD rate 2%/week exceeds market norm.",
    companyStandard: "LD cap 10%, grace 7 days", deviation: "No cap stated (vs. 10% cap). No grace period (vs. 7 days). Rate 2×  standard.", reviewStatus: "Confirmed",
  },
  {
    dimensionId: "D3", dimensionName: "Liability & Indemnification",
    extractedValue: "Uncapped liability. No exclusion of consequential damages. Broad indemnification including client's losses.",
    verbatimSource: "The Contractor shall be liable for all losses, damages, costs and expenses arising from or in connection with the Works without limitation. The Contractor shall indemnify the Employer against all claims, including consequential and indirect losses.",
    pageRef: "General Conditions, p.14 §10.1", confidence: 97, status: "Found", subScore: 0, band: "Red",
    isKnockout: true, knockoutReason: "Uncapped liability — no limitation stated. Consequential damages included.",
    companyStandard: "Liability cap 100%, no consequential", deviation: "No cap (vs. 100% cap). Consequential damages included (vs. excluded).", reviewStatus: "Confirmed",
  },
  {
    dimensionId: "D4", dimensionName: "Warranty / Defect Liability",
    extractedValue: "36-month warranty. Defects notified up to 60 months from handover. Warranty bond 5% of contract value.",
    verbatimSource: "The Defects Notification Period shall be 36 months. Latent defects may be notified up to 60 months from the date of taking over. The Contractor shall provide a warranty bond equivalent to 5% of the Contract Price.",
    pageRef: "General Conditions, p.16 §11.3", confidence: 93, status: "Found", subScore: 35, band: "Amber",
    isKnockout: false, companyStandard: "24 months, no bond", deviation: "Warranty 12mo longer. Latent defects 60mo. Bond 5% required.", reviewStatus: "Pending",
  },
  {
    dimensionId: "D5", dimensionName: "Scope & Change Orders",
    extractedValue: "Employer has unilateral right to order changes up to 15% of contract value. Changes priced per Employer's rates.",
    verbatimSource: "The Employer may at any time instruct Variations up to 15% of the Contract Price. Variations shall be valued using the rates and prices in the Contract or, if not applicable, reasonable rates determined by the Engineer.",
    pageRef: "General Conditions, p.9 §13.1", confidence: 91, status: "Found", subScore: 40, band: "Amber",
    isKnockout: false, companyStandard: "Bilateral pricing, no unilateral changes", deviation: "Unilateral changes up to 15%. Employer's rates used.", reviewStatus: "Pending",
  },
  {
    dimensionId: "D6", dimensionName: "Price Adjustment",
    extractedValue: "Fixed price. No indexation clause. Currency risk on contractor.",
    verbatimSource: "The Contract Price is fixed and firm. No adjustment shall be made for changes in the cost of labour, materials, or exchange rates.",
    pageRef: "General Conditions, p.10 §14.1", confidence: 95, status: "Found", subScore: 20, band: "Red",
    isKnockout: false, companyStandard: "Quarterly indexation, fixed labor 12mo", deviation: "No indexation at all. Full material and currency risk on contractor.", reviewStatus: "Pending",
  },
  {
    dimensionId: "D7", dimensionName: "Termination",
    extractedValue: "Employer may terminate for convenience with 14 days notice. Compensation limited to work performed, no margin on cancelled scope.",
    verbatimSource: "The Employer may terminate the Contract for convenience by giving 14 days' notice. Upon such termination, the Contractor shall be entitled to payment for work properly executed prior to termination but shall not be entitled to any loss of profit on work not performed.",
    pageRef: "General Conditions, p.20 §15.5", confidence: 94, status: "Found", subScore: 30, band: "Red",
    isKnockout: false, companyStandard: "30 days notice, compensation for performed work", deviation: "Notice period halved. No margin on cancelled scope.", reviewStatus: "Pending",
  },
  {
    dimensionId: "D8", dimensionName: "Securities",
    extractedValue: "Performance bond 15% of contract value. On-demand bond required.",
    verbatimSource: "The Contractor shall provide a performance security in the amount of 15% of the Contract Price in the form of an on-demand bank guarantee.",
    pageRef: "General Conditions, p.22 §4.2", confidence: 92, status: "Found", subScore: 35, band: "Amber",
    isKnockout: false, companyStandard: "Performance bond max 10%", deviation: "Bond 15% vs 10% standard. On-demand vs conditional.", reviewStatus: "Pending",
  },
  {
    dimensionId: "D9", dimensionName: "Insurance",
    extractedValue: "All-risk insurance required. Professional liability EUR 20M. Employer named as additional insured.",
    verbatimSource: "The Contractor shall effect and maintain an all-risks insurance policy with professional indemnity cover of not less than EUR 20,000,000. The Employer shall be named as co-insured.",
    pageRef: "General Conditions, p.23 §18.1", confidence: 87, status: "Found", subScore: 55, band: "Amber",
    isKnockout: false, companyStandard: "CAR + liability SEK 50M", deviation: "EUR 20M (~SEK 220M) significantly exceeds standard coverage.", reviewStatus: "Pending",
  },
  {
    dimensionId: "D10", dimensionName: "Schedule & Site Risk",
    extractedValue: "Aggressive timeline. No site access guarantee. Unforeseen conditions at contractor's risk.",
    verbatimSource: "The Contractor shall complete the Works by the Date for Completion. Access to the Site is subject to the progress of preceding works by others. The Contractor shall be deemed to have inspected the Site and to have satisfied himself regarding all conditions.",
    pageRef: "Technical Requirements, p.5 §3.1", confidence: 86, status: "Found", subScore: 25, band: "Red",
    isKnockout: false, companyStandard: "Access guaranteed, force majeure per AB 04", deviation: "No access guarantee. Site risk on contractor. No force majeure clause.", reviewStatus: "Pending",
  },
  {
    dimensionId: "D11", dimensionName: "Dispute Resolution",
    extractedValue: "English law. Disputes in London ICC arbitration. No lien rights preserved.",
    verbatimSource: "This Contract shall be governed by English law. Any dispute shall be referred to and finally resolved by arbitration under the ICC Rules, with the seat of arbitration in London.",
    pageRef: "General Conditions, p.28 §20.6", confidence: 95, status: "Found", subScore: 45, band: "Amber",
    isKnockout: false, companyStandard: "Swedish law, SCC arbitration", deviation: "English law vs Swedish. ICC London vs SCC Stockholm.", reviewStatus: "Pending",
  },
  {
    dimensionId: "D12", dimensionName: "Acceptance & Handover",
    extractedValue: "No deemed acceptance. Engineer has sole discretion on acceptance. No punch-list timeline.",
    verbatimSource: "The Works shall not be considered complete until the Engineer has issued a Taking-Over Certificate. The Engineer may withhold such certificate at his discretion until all defects are remedied.",
    pageRef: "General Conditions, p.26 §10.1", confidence: 89, status: "Found", subScore: 30, band: "Red",
    isKnockout: false, companyStandard: "AB 04 acceptance, 14-day deemed", deviation: "No deemed acceptance. Engineer discretion. No punch-list timeline.", reviewStatus: "Pending",
  },
];

// ============================================================
// Additional RFPs (summary-level for pipeline)
// ============================================================
export const rfps: RFP[] = [
  {
    id: "skanska-ventilation-2024", customerId: "skanska", customerName: "Skanska",
    project: "Karolinska Hospital Wing — Ventilation Installation",
    projectType: "Ventilation", compositeScore: 78, band: "Green", status: "Reviewed",
    date: "2024-11-15", documentCount: 3, pageCount: 47, language: "Swedish",
    contractValue: "SEK 42,000,000", findings: skanskaFindings,
    sourceDocumentTitle: "Karolinska_Ventilation_RFP_2024.pdf",
  },
  {
    id: "ncc-infrastructure-2024", customerId: "ncc", customerName: "NCC",
    project: "Stockholm Metro Extension — Tunnel MEP Infrastructure",
    projectType: "Infrastructure", compositeScore: 34, band: "Red", status: "Under Review",
    date: "2024-12-02", documentCount: 5, pageCount: 128, language: "English",
    contractValue: "EUR 18,500,000", findings: nccFindings,
    sourceDocumentTitle: "NCC_Metro_Extension_RFP_2024.pdf",
  },
  {
    id: "peab-electrical-2024", customerId: "peab", customerName: "Peab",
    project: "Malmö Commercial Center — Electrical Systems",
    projectType: "Electrical", compositeScore: 62, band: "Amber", status: "Reviewed",
    date: "2024-11-28", documentCount: 2, pageCount: 34, language: "Swedish",
    contractValue: "SEK 28,000,000", findings: [],
    sourceDocumentTitle: "Peab_Malmö_Electrical_RFP_2024.pdf",
  },
  {
    id: "hochtief-energy-2024", customerId: "hochtief", customerName: "HOCHTIEF",
    project: "Hamburg Port Authority — Energy Optimization",
    projectType: "Energy", compositeScore: 73, band: "Green", status: "Reviewed",
    date: "2024-10-20", documentCount: 4, pageCount: 62, language: "German",
    contractValue: "EUR 8,200,000", findings: [],
    sourceDocumentTitle: "HOCHTIEF_Hamburg_Energy_RFP_2024.pdf",
  },
  {
    id: "implenia-plumbing-2024", customerId: "implenia", customerName: "Implenia",
    project: "Zürich Residential Complex — Pipe & Plumbing",
    projectType: "Plumbing", compositeScore: 55, band: "Amber", status: "Under Review",
    date: "2024-12-05", documentCount: 3, pageCount: 41, language: "German",
    contractValue: "CHF 5,400,000", findings: [],
    sourceDocumentTitle: "Implenia_Zürich_Plumbing_RFP_2024.pdf",
  },
  {
    id: "aarsleff-ventilation-2024", customerId: "aarsleff", customerName: "Aarsleff",
    project: "Copenhagen Airport T4 — Ventilation Retrofit",
    projectType: "Ventilation", compositeScore: 76, band: "Green", status: "Reviewed",
    date: "2024-11-10", documentCount: 3, pageCount: 38, language: "Danish",
    contractValue: "DKK 32,000,000", findings: [],
    sourceDocumentTitle: "Aarsleff_CPH_T4_Ventilation_RFP_2024.pdf",
  },
  {
    id: "skanska-electrical-2024", customerId: "skanska", customerName: "Skanska",
    project: "Gothenburg Data Center — Electrical Infrastructure",
    projectType: "Electrical", compositeScore: 81, band: "Green", status: "Scored",
    date: "2024-12-08", documentCount: 4, pageCount: 55, language: "Swedish",
    contractValue: "SEK 67,000,000", findings: [],
    sourceDocumentTitle: "Skanska_GBG_DataCenter_RFP_2024.pdf",
  },
  {
    id: "ncc-plumbing-2024", customerId: "ncc", customerName: "NCC",
    project: "Oslo Office Park — Plumbing & HVAC",
    projectType: "Plumbing", compositeScore: 48, band: "Amber", status: "Under Review",
    date: "2024-12-10", documentCount: 3, pageCount: 44, language: "Norwegian",
    contractValue: "NOK 24,000,000", findings: [],
    sourceDocumentTitle: "NCC_Oslo_OfficePark_RFP_2024.pdf",
  },
  {
    id: "peab-infrastructure-2024", customerId: "peab", customerName: "Peab",
    project: "Uppsala University — Campus Infrastructure",
    projectType: "Infrastructure", compositeScore: 69, band: "Amber", status: "Scored",
    date: "2024-12-01", documentCount: 5, pageCount: 89, language: "Swedish",
    contractValue: "SEK 51,000,000", findings: [],
    sourceDocumentTitle: "Peab_Uppsala_Campus_RFP_2024.pdf",
  },
  {
    id: "hochtief-ventilation-2024", customerId: "hochtief", customerName: "HOCHTIEF",
    project: "Frankfurt Airport — Terminal Ventilation",
    projectType: "Ventilation", compositeScore: 70, band: "Green", status: "Reviewed",
    date: "2024-11-25", documentCount: 4, pageCount: 72, language: "German",
    contractValue: "EUR 12,500,000", findings: [],
    sourceDocumentTitle: "HOCHTIEF_FRA_Terminal_RFP_2024.pdf",
  },
];

// ============================================================
// Pipeline trend data (monthly)
// ============================================================
export const pipelineTrend = [
  { month: "Jan", count: 3 }, { month: "Feb", count: 5 }, { month: "Mar", count: 4 },
  { month: "Apr", count: 6 }, { month: "May", count: 3 }, { month: "Jun", count: 7 },
  { month: "Jul", count: 2 }, { month: "Aug", count: 4 }, { month: "Sep", count: 5 },
  { month: "Oct", count: 6 }, { month: "Nov", count: 8 }, { month: "Dec", count: 4 },
];

// ============================================================
// Risk trend data (monthly avg scores)
// ============================================================
export const riskTrend = [
  { month: "Jan", avgScore: 72 }, { month: "Feb", avgScore: 68 }, { month: "Mar", avgScore: 65 },
  { month: "Apr", avgScore: 70 }, { month: "May", avgScore: 63 }, { month: "Jun", avgScore: 58 },
  { month: "Jul", avgScore: 61 }, { month: "Aug", avgScore: 66 }, { month: "Sep", avgScore: 64 },
  { month: "Oct", avgScore: 59 }, { month: "Nov", avgScore: 62 }, { month: "Dec", avgScore: 64 },
];

// ============================================================
// Master data records
// ============================================================
export const masterDataRecords: MasterDataRecord[] = [
  { id: "md-1", rfpId: "skanska-ventilation-2024", customerName: "Skanska", project: "Karolinska Hospital Wing", field: "Customer Legal Entity", value: "Skanska Sverige AB", source: "Main RFP", pageRef: "p.1", confidence: 99, validationStatus: "Validated" },
  { id: "md-2", rfpId: "skanska-ventilation-2024", customerName: "Skanska", project: "Karolinska Hospital Wing", field: "Site Address", value: "Karolinska vägen 17, 171 76 Solna", source: "Technical Specification", pageRef: "p.2", confidence: 95, validationStatus: "Validated" },
  { id: "md-3", rfpId: "skanska-ventilation-2024", customerName: "Skanska", project: "Karolinska Hospital Wing", field: "Contract Value", value: "SEK 42,000,000", source: "Main RFP", pageRef: "p.3 §2.1", confidence: 98, validationStatus: "Validated" },
  { id: "md-4", rfpId: "skanska-ventilation-2024", customerName: "Skanska", project: "Karolinska Hospital Wing", field: "Payment Terms", value: "Net 45 days", source: "T&C Annex", pageRef: "p.12 §6.8", confidence: 97, validationStatus: "Validated" },
  { id: "md-5", rfpId: "skanska-ventilation-2024", customerName: "Skanska", project: "Karolinska Hospital Wing", field: "Project Type", value: "Ventilation Installation", source: "Main RFP", pageRef: "p.1 §1.1", confidence: 92, validationStatus: "Fuzzy" },
  { id: "md-6", rfpId: "skanska-ventilation-2024", customerName: "Skanska", project: "Karolinska Hospital Wing", field: "Completion Date", value: "2025-03-15", source: "Technical Specification", pageRef: "p.3 §2.1", confidence: 93, validationStatus: "Validated" },
  { id: "md-7", rfpId: "ncc-infrastructure-2024", customerName: "NCC", project: "Stockholm Metro Extension", field: "Customer Legal Entity", value: "NCC Infrastructure AB", source: "General Conditions", pageRef: "p.1", confidence: 97, validationStatus: "Validated" },
  { id: "md-8", rfpId: "ncc-infrastructure-2024", customerName: "NCC", project: "Stockholm Metro Extension", field: "Site Address", value: "Slussen Station, Stockholm", source: "Technical Requirements", pageRef: "p.2", confidence: 82, validationStatus: "Fuzzy" },
  { id: "md-9", rfpId: "ncc-infrastructure-2024", customerName: "NCC", project: "Stockholm Metro Extension", field: "Contract Value", value: "EUR 18,500,000", source: "General Conditions", pageRef: "p.3 §1.1", confidence: 99, validationStatus: "Validated" },
  { id: "md-10", rfpId: "ncc-infrastructure-2024", customerName: "NCC", project: "Stockholm Metro Extension", field: "Payment Terms", value: "Net 90 days", source: "General Conditions", pageRef: "p.8 §14.7", confidence: 96, validationStatus: "Conflict" },
  { id: "md-11", rfpId: "ncc-infrastructure-2024", customerName: "NCC", project: "Stockholm Metro Extension", field: "Governing Law", value: "English law", source: "General Conditions", pageRef: "p.28 §20.6", confidence: 95, validationStatus: "Validated" },
  { id: "md-12", rfpId: "ncc-infrastructure-2024", customerName: "NCC", project: "Stockholm Metro Extension", field: "Currency", value: "EUR", source: "General Conditions", pageRef: "p.3 §1.1", confidence: 99, validationStatus: "Validated" },
  { id: "md-13", rfpId: "peab-electrical-2024", customerName: "Peab", project: "Malmö Commercial Center", field: "Customer Legal Entity", value: "Peab AB", source: "Main RFP", pageRef: "p.1", confidence: 98, validationStatus: "Validated" },
  { id: "md-14", rfpId: "peab-electrical-2024", customerName: "Peab", project: "Malmö Commercial Center", field: "Contract Value", value: "SEK 28,000,000", source: "Main RFP", pageRef: "p.2 §1.3", confidence: 97, validationStatus: "Validated" },
  { id: "md-15", rfpId: "hochtief-energy-2024", customerName: "HOCHTIEF", project: "Hamburg Port Authority", field: "Customer Legal Entity", value: "HOCHTIEF Solutions AG", source: "Main RFP", pageRef: "p.1", confidence: 96, validationStatus: "Fuzzy" },
];

// ============================================================
// Dimension frequency data for insights
// ============================================================
export const dimensionFrequency = [
  { id: "D1", name: "Payment Terms", triggerRate: 45, knockoutRate: 0 },
  { id: "D2", name: "Liquidated Damages", triggerRate: 72, knockoutRate: 18 },
  { id: "D3", name: "Liability", triggerRate: 68, knockoutRate: 22 },
  { id: "D4", name: "Warranty", triggerRate: 38, knockoutRate: 0 },
  { id: "D5", name: "Scope & Changes", triggerRate: 52, knockoutRate: 0 },
  { id: "D6", name: "Price Adjustment", triggerRate: 41, knockoutRate: 0 },
  { id: "D7", name: "Termination", triggerRate: 63, knockoutRate: 8 },
  { id: "D8", name: "Securities", triggerRate: 28, knockoutRate: 0 },
  { id: "D9", name: "Insurance", triggerRate: 22, knockoutRate: 0 },
  { id: "D10", name: "Schedule & Site", triggerRate: 55, knockoutRate: 5 },
  { id: "D11", name: "Dispute Resolution", triggerRate: 35, knockoutRate: 0 },
  { id: "D12", name: "Acceptance", triggerRate: 30, knockoutRate: 0 },
];

// Helpers
export function getBandColor(band: RiskBand): string {
  switch (band) {
    case "Green": return "#22C55E";
    case "Amber": return "#F59E0B";
    case "Red": return "#EF4444";
  }
}

export function getScoreBand(score: number): RiskBand {
  if (score >= 70) return "Green";
  if (score >= 50) return "Amber";
  return "Red";
}

export function getRfpById(id: string): RFP | undefined {
  return rfps.find(r => r.id === id);
}
