export interface SkillItem {
  name: string;
  category: "Marketing Strategy" | "Technical & CS" | "Analytics & Data" | "Creative & UX";
  /** Optional proficiency score. Leave unset unless it is backed by a real assessment. */
  level?: number;
  highlighted?: boolean;
}

// Every entry maps to the "Core Skills" section of the resume.
export const skillsData: SkillItem[] = [
  // Marketing Strategy — Performance Marketing, Market Research & Strategy
  { name: "Performance Marketing (Meta Ads & ChatGPT Ads)", category: "Marketing Strategy", highlighted: true },
  { name: "Campaign Planning & Funnel Strategy", category: "Marketing Strategy", highlighted: true },
  { name: "Market Research & Competitor Analysis", category: "Marketing Strategy" },
  { name: "ICPs, Buyer Personas & Audience Segmentation", category: "Marketing Strategy", highlighted: true },
  { name: "Customer Acquisition Strategy", category: "Marketing Strategy" },

  // Creative & UX — CRO and Consumer Psychology, creative
  { name: "Conversion Rate Optimization & Landing Pages", category: "Creative & UX", highlighted: true },
  { name: "Behavioural Psychology & Persuasion", category: "Creative & UX", highlighted: true },
  { name: "Ad Copywriting & Creative Strategy", category: "Creative & UX" },

  // Analytics & Data — Analytics and Marketing Technology
  { name: "GA4 & Conversion Event Tracking", category: "Analytics & Data", highlighted: true },
  { name: "Google Tag Manager & Meta Pixel", category: "Analytics & Data" },
  { name: "Microsoft Clarity", category: "Analytics & Data" },
  { name: "Lead Automation (Zapier, Google Sheets, Zoho CRM)", category: "Analytics & Data" },

  // Technical & CS — Web and Technical Skills
  { name: "Shopify, Liquid & Admin GraphQL", category: "Technical & CS", highlighted: true },
  { name: "WordPress & Landing Page Builds", category: "Technical & CS" },
  { name: "React, Next.js, TypeScript & Node.js", category: "Technical & CS", highlighted: true },
  { name: "HTML, CSS & JavaScript", category: "Technical & CS" },
  { name: "Python & SQL", category: "Technical & CS" }
];
