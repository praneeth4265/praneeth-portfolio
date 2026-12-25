export interface SkillItem {
  name: string;
  /** A short name for tight places, such as the reactor's core. */
  short: string;
  /** The skill as a verb, for "I ___." */
  verb: string;
  category: "Marketing Strategy" | "Technical & CS" | "Analytics & Data" | "Creative & UX";
  /** Where the resume shows this skill at work: projects, programmes or this site. */
  proof: string[];
  /** The panel for this skill, at /images/skills/<art>.webp: the noir detective on the case. Without
      one, the card shows the skill as a case-file title. */
  art?: string;
}

// Every entry maps to the "Core Skills" section of the resume, and every proof to a project
// or programme on it. No proficiency scores: the proof is the score.
export const skillsData: SkillItem[] = [
  // Marketing Strategy: Performance Marketing, Market Research and Strategy
  { name: "Performance Marketing (Meta Ads & ChatGPT Ads)", short: "Meta and ChatGPT Ads", verb: "run Meta and ChatGPT ads", category: "Marketing Strategy", proof: ["Issac Luxe", "Credora", "Drott Media"], art: "ads" },
  { name: "Campaign Planning & Funnel Strategy", short: "Campaign and funnel planning", verb: "plan the whole funnel", category: "Marketing Strategy", proof: ["Drott Media", "Issac Luxe"], art: "funnel" },
  { name: "Market Research & Competitor Analysis", short: "Market research", verb: "dig through the market", category: "Marketing Strategy", proof: ["Drott Media", "Issac Luxe", "CareYogis", "Kifa Homes"], art: "market" },
  { name: "ICPs, Buyer Personas & Audience Segmentation", short: "ICPs and personas", verb: "find the right buyer", category: "Marketing Strategy", proof: ["Drott Media", "CareYogis"], art: "buyer" },
  { name: "Customer Acquisition Strategy", short: "Customer acquisition", verb: "plan how customers arrive", category: "Marketing Strategy", proof: ["Drott Media"], art: "acquisition" },

  // Creative & UX: CRO and Consumer Psychology
  { name: "Conversion Rate Optimization & Landing Pages", short: "CRO and landing pages", verb: "turn pages into sales", category: "Creative & UX", proof: ["Drott Media", "Issac Luxe", "CRO certification"], art: "cro" },
  { name: "Behavioural Psychology & Persuasion", short: "Persuasion psychology", verb: "speak fluent persuasion", category: "Creative & UX", proof: ["Kifa Homes", "Drott Media"], art: "persuasion" },
  { name: "Ad Copywriting & Creative Strategy", short: "Ad copy and creative", verb: "write the hook", category: "Creative & UX", proof: ["Credora", "Issac Luxe"], art: "hook" },

  // Analytics & Data: Analytics and Marketing Technology
  { name: "GA4 & Conversion Event Tracking", short: "GA4 and conversion events", verb: "count every conversion", category: "Analytics & Data", proof: ["Drott Media", "Issac Luxe"], art: "conversions" },
  { name: "Google Tag Manager & Meta Pixel", short: "GTM and Meta Pixel", verb: "wire GTM and the Pixel", category: "Analytics & Data", proof: ["Drott Media", "Issac Luxe"], art: "tags" },
  { name: "Microsoft Clarity", short: "Microsoft Clarity", verb: "watch where people get stuck", category: "Analytics & Data", proof: ["Digital Nest PGP"], art: "clarity" },
  { name: "Lead Automation (Zapier, Google Sheets, Zoho CRM)", short: "Zapier, Sheets, Zoho", verb: "automate the follow-up", category: "Analytics & Data", proof: ["Drott Media", "Issac Luxe"], art: "automation" },

  // Technical & CS: Web and Technical Skills
  { name: "Shopify, Liquid & Admin GraphQL", short: "Shopify and GraphQL", verb: "build Shopify stores", category: "Technical & CS", proof: ["Kifa Homes"], art: "shopify" },
  { name: "WordPress & Landing Page Builds", short: "WordPress builds", verb: "ship WordPress pages", category: "Technical & CS", proof: ["Drott Media", "Issac Luxe", "WordPress certificate"], art: "wordpress" },
  { name: "React, Next.js, TypeScript & Node.js", short: "React, Next.js, TS", verb: "code in React and Next.js", category: "Technical & CS", proof: ["GrowthLab", "this site"], art: "react" },
  { name: "HTML, CSS & JavaScript", short: "HTML, CSS, JS", verb: "hand-write HTML, CSS and JS", category: "Technical & CS", proof: ["Issac Luxe", "this site"], art: "html" },
  { name: "Python & SQL", short: "Python and SQL", verb: "query with Python and SQL", category: "Technical & CS", proof: ["B.E. in AI and ML, CBIT"], art: "python-sql" },
];
