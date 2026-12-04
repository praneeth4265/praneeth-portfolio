export type ProjectCategory = "campaign" | "creative" | "strategy" | "technical";

export interface ProjectMetric {
  label: string;
  value: string;
  change?: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  tagline: string;
  category: ProjectCategory;
  thumbnailUrl: string;
  coverUrl: string;
  summary: string;
  metrics: ProjectMetric[];
  techStack: string[];
  challenge: string;
  solution: string;
  outcome: string;
  liveUrl?: string;
  caseStudyUrl?: string;
  featured: boolean;
  bentoSpan?: "col-span-1 row-span-1" | "col-span-2 row-span-1" | "col-span-1 row-span-2" | "col-span-2 row-span-2";
}

// Project content mirrors the "Marketing and Growth Projects" and "Technical Projects"
// sections of the resume. Metrics are factual scope figures only — no invented results.
// Images are stand-ins from /public/images until real project screenshots are added.
export const projectsData: Project[] = [
  {
    id: "kifa-homes",
    title: "Kifa Homes — Founder, E-commerce & Growth",
    slug: "kifa-homes-ecommerce-growth",
    tagline: "I didn't just study D2C. I founded a store and built it from catalogue to checkout.",
    category: "creative",
    thumbnailUrl: "/images/nykaa_store.png",
    coverUrl: "/images/nykaa_store.png",
    summary: "Kifa Homes is a D2C Shopify storefront I founded and launched as an ongoing Digital Nest project. It's where every idea I've learned gets tested on real shoppers: behavioural psychology in merchandising, persuasion in the copy, and AI-assisted engineering behind the catalogue.",
    metrics: [
      { label: "Products Live", value: "27" },
      { label: "Smart Collections", value: "8" },
      { label: "Native Bundles", value: "4" }
    ],
    techStack: ["Shopify", "Liquid", "Shopify Admin GraphQL", "Claude Code", "GA4", "GTM", "Meta Pixel"],
    challenge: "A new home store has no brand recognition, no reviews and no margin for error. Every product page, offer and collection has to earn trust and protect margin at the same time, without an agency or a development team behind it.",
    solution: "Launched a storefront with 27 products, 8 smart collections, 4 native product bundles and margin-conscious promotional offers. Applied behavioural psychology, mental models and persuasion frameworks to merchandising, copywriting and storefront design. Directed AI-assisted development with Claude Code and the Shopify Admin GraphQL API for catalogue operations, metafield-driven product experiences and custom theme iterations.",
    outcome: "A live store at kifahome.store, built on evidence-led product research, competitor analysis, unit-economics modelling and SEO optimisation, with a phased GA4, GTM and Meta measurement roadmap for growth.",
    liveUrl: "https://kifahome.store",
    featured: true,
    bentoSpan: "col-span-2 row-span-2"
  },
  {
    id: "drott-media",
    title: "Drott Media — B2B Customer Acquisition Strategy",
    slug: "drott-media-b2b-customer-acquisition",
    tagline: "B2B buyers don't impulse-buy. So I designed the whole path from first ad to qualified lead.",
    category: "strategy",
    thumbnailUrl: "/images/zapier_integration.png",
    coverUrl: "/images/zapier_integration.png",
    summary: "A full-funnel customer acquisition strategy for a B2B media business, built as a Digital Nest practical project. It runs from market research and ideal customer profiles through Meta Ads, landing page CRO and tracking, to a lead pipeline that sorts out who is actually worth a sales call.",
    metrics: [
      { label: "Ad Channel", value: "Meta Ads" },
      { label: "CRO Frameworks", value: "Fogg + LIFT" },
      { label: "Lead CRM", value: "Zoho" }
    ],
    techStack: ["Meta Ads", "WordPress", "Divi", "GTM", "GA4", "Meta Pixel", "Zapier", "Google Sheets", "Zoho CRM"],
    challenge: "B2B acquisition fails when ads, landing pages and sales follow-up are planned in isolation. Without a clear picture of who the buyer is and what makes them act, budget goes to clicks that never become conversations.",
    solution: "Conducted market, competitor and audience research to build ICPs and buyer personas, then designed a full-funnel Meta Ads strategy around them. Audited landing pages with the Fogg Behavior Model and LIFT Model, covering value propositions, trust signals, CTA placement and messaging. Planned the landing page and tracking with WordPress, Divi, GTM, GA4 and Meta Pixel.",
    outcome: "A connected acquisition system: lead-management workflows linking Zapier, Google Sheets and Zoho CRM, with defined pipeline stages and lead qualification criteria, so every lead arrives already sorted.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  },
  {
    id: "growthlab",
    title: "GrowthLab — Marketing Strategy Simulator",
    slug: "growthlab-marketing-strategy-simulator",
    tagline: "Spend the budget in a simulator before you spend it for real.",
    category: "technical",
    thumbnailUrl: "/images/gtm_implementation.png",
    coverUrl: "/images/gtm_implementation.png",
    summary: "A full-stack paid-social campaign simulator where my two backgrounds meet: computer science and performance marketing. GrowthLab models the full impression-to-revenue funnel so you can see how one change in CTR or CPM ripples all the way through to ROAS.",
    metrics: [
      { label: "Funnel KPIs Modelled", value: "13" },
      { label: "Core Modules", value: "A/B + Scoring" },
      { label: "Stack", value: "Full-Stack" }
    ],
    techStack: ["Next.js", "React", "TypeScript", "Prisma"],
    challenge: "Campaign metrics are usually learned one at a time, but in a real account they move together. A cheaper CPM can hide a worse CVR, and a better CTR can still lose money. Without a way to see the whole funnel at once, those trade-offs stay invisible.",
    solution: "Built a simulator that models the impression-to-revenue funnel through 13 marketing KPIs, including CPM, CTR, CPC, CVR, CPA and ROAS. Added A/B testing and campaign scoring modules that compare variants on ROAS, CPA and budget efficiency.",
    outcome: "A working tool for evaluating budget efficiency across configurable industry scenarios, built on a type-safe full-stack architecture with Next.js, TypeScript and Prisma.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  },
  {
    id: "issac-luxe",
    title: "Issac Luxe — Healthcare Performance Marketing",
    slug: "issac-luxe-healthcare-performance-marketing",
    tagline: "In healthcare, trust converts before the offer does. I built the funnel around that.",
    category: "campaign",
    thumbnailUrl: "/images/landing_page.png",
    coverUrl: "/images/landing_page.png",
    summary: "An end-to-end healthcare performance marketing build, done independently as a Digital Nest practical project. I researched the market, configured the Meta Ads campaign, built the landing pages and wired up conversion tracking and lead capture.",
    metrics: [
      { label: "Sector", value: "Healthcare" },
      { label: "Ad Channel", value: "Meta Ads" },
      { label: "Tracking", value: "GA4 + GTM" }
    ],
    techStack: ["Meta Ads", "WordPress", "HTML", "CSS", "JavaScript", "GA4", "GTM", "Meta Pixel", "Zapier", "Google Sheets"],
    challenge: "Healthcare audiences are cautious, and a generic ad-to-form funnel feels risky to them. The campaign had to be targeted precisely, and the landing experience had to answer doubts before asking for details.",
    solution: "Independently conducted healthcare market, competitor and audience research, then configured a Meta Ads campaign covering objectives, audience targeting, budget, placements and creative assets. Developed conversion-focused landing pages in WordPress and hand-written HTML, CSS and JavaScript, applying CRO principles, persuasive copywriting and funnel design.",
    outcome: "A measurable funnel: GA4, GTM and Meta Pixel for conversion measurement, with lead capture flowing into Google Sheets through Zapier.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  },
  {
    id: "careyogis",
    title: "CareYogis — Healthcare Marketing Research & Content Strategy",
    slug: "careyogis-healthcare-content-strategy",
    tagline: "Content that answers what patients are actually asking, at the stage they're asking it.",
    category: "strategy",
    thumbnailUrl: "/images/bewakoof_content.png",
    coverUrl: "/images/bewakoof_content.png",
    summary: "An independent strategic project for a healthcare brand. I started with evidence-based research into what motivates and worries its customers, then turned that into a content strategy and calendar mapped to every stage of the customer journey.",
    metrics: [
      { label: "Journey Stages Mapped", value: "3" },
      { label: "Channels", value: "Organic + Paid" },
      { label: "Deliverable", value: "Content Calendar" }
    ],
    techStack: ["Market Research", "Competitor Analysis", "Audience Research", "Customer Journey Mapping", "Content Strategy"],
    challenge: "Healthcare content often defaults to generic awareness posts that don't move anyone closer to a decision. Without knowing customers' real motivations and pain points, content fills a calendar but doesn't build trust or drive action.",
    solution: "Conducted evidence-based healthcare market, competitor and audience research to identify customer motivations, pain points and content opportunities. Mapped customer journeys across awareness, consideration and conversion.",
    outcome: "A research-backed content strategy and an actionable content calendar for both organic and paid marketing channels, with every piece tied to a journey stage.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  },
  {
    id: "credora",
    title: "Credora — Paid Advertising Campaign in ChatGPT",
    slug: "credora-chatgpt-paid-advertising",
    tagline: "A new ad platform has no playbook yet. I launched a campaign on it anyway.",
    category: "campaign",
    thumbnailUrl: "/images/midjourney_automation.png",
    coverUrl: "/images/midjourney_automation.png",
    summary: "A campaign execution project for a digital education brand, run on ChatGPT's advertising platform. I independently configured and launched the campaign end to end, on a channel where most marketers haven't run a single ad yet.",
    metrics: [
      { label: "Ad Platform", value: "ChatGPT Ads" },
      { label: "Vertical", value: "EdTech" },
      { label: "Execution", value: "End-to-End" }
    ],
    techStack: ["ChatGPT Ads", "Campaign Planning", "Ad Copywriting", "Creative Strategy", "Budget Allocation"],
    challenge: "Conversational AI ads are a new channel with few established best practices. Ads appear alongside a user's conversation rather than in a feed, so relevance and context matter more than reach.",
    solution: "Independently configured the campaign for a digital education brand, including campaign objectives, budget, ad groups, contextual hints, ad copy and creative assets.",
    outcome: "A live campaign on an emerging ad platform, and first-hand experience with how contextual targeting in AI assistants differs from social and search advertising.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  }
];
