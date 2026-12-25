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
    title: "Kifa Homes — Side project, a Shopify store build",
    slug: "kifa-homes-ecommerce-growth",
    tagline: "A one-off side project: build a whole D2C store, end to end, to test what I knew about persuasion.",
    category: "creative",
    thumbnailUrl: "/images/nykaa_store.png",
    coverUrl: "/images/nykaa_store.png",
    summary: "Most marketers learn e-commerce from case studies about other people's stores. So, once, I built one myself. Kifa Homes was a side project: a D2C Shopify storefront where every product page, bundle and offer was a test of behavioural psychology, persuasive copy and AI-assisted engineering.",
    metrics: [
      { label: "Products Live", value: "27" },
      { label: "Smart Collections", value: "8" },
      { label: "Native Bundles", value: "4" }
    ],
    techStack: ["Shopify", "Liquid", "Shopify Admin GraphQL", "Claude Code", "GA4", "GTM", "Meta Pixel"],
    challenge: "A new store starts with nothing — no brand recall, no reviews, no second chances. Every product page has to earn trust from a stranger. Every discount has to convert without bleeding margin. And every theme change has to ship without a development team behind it.",
    solution: "27 products organised into 8 smart collections and 4 native bundles, with promotional offers built margin-first. Behavioural psychology, mental models and persuasion frameworks applied to merchandising, copywriting and storefront design. AI-assisted development directed through Claude Code and the Shopify Admin GraphQL API — catalogue operations, metafield-driven product experiences and custom theme iterations, without waiting on a developer.",
    outcome: "A finished store at kifahome.store, grounded in product research, competitor analysis and unit-economics modelling, with SEO optimisation and a phased GA4, GTM and Meta measurement roadmap. The lesson: a storefront is a persuasion system — the design, the copy and the margins all have to argue the same case.",
    liveUrl: "https://kifahome.store",
    featured: true,
    bentoSpan: "col-span-2 row-span-2"
  },
  {
    id: "drott-media",
    title: "Drott Media — B2B Customer Acquisition Strategy",
    slug: "drott-media-b2b-customer-acquisition",
    tagline: "B2B buyers don't impulse-buy. So I mapped every step between the first ad and the sales call.",
    category: "strategy",
    thumbnailUrl: "/images/zapier_integration.png",
    coverUrl: "/images/zapier_integration.png",
    summary: "Most B2B ad budgets buy clicks from people who were never going to sign. I built Drott Media's acquisition strategy the other way round — define the buyer first, then design the ads, the landing page and the lead pipeline around that one person.",
    metrics: [
      { label: "Ad Channel", value: "Meta Ads" },
      { label: "CRO Frameworks", value: "Fogg + LIFT" },
      { label: "Lead CRM", value: "Zoho" }
    ],
    techStack: ["Meta Ads", "WordPress", "Divi", "GTM", "GA4", "Meta Pixel", "Zapier", "Google Sheets", "Zoho CRM"],
    challenge: "B2B acquisition breaks when ads, landing pages and sales follow-up are planned in separate rooms. The ad promises one thing. The landing page says another. Leads land in a spreadsheet nobody checks. Budget goes to clicks that never become conversations.",
    solution: "Market, competitor and audience research distilled into ICPs and buyer personas. A full-funnel Meta Ads strategy built on top of them. Landing page audits run through the Fogg Behavior Model and LIFT Model — value proposition, trust signals, CTA placement, messaging. Landing page and tracking plans across WordPress, Divi, GTM, GA4 and Meta Pixel.",
    outcome: "Lead-management workflows connecting Zapier, Google Sheets and Zoho CRM, with defined pipeline stages and qualification criteria — so sales talks to qualified leads, not every form fill. The insight: acquisition isn't an ad problem. It's a handoff problem.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  },
  {
    id: "growthlab",
    title: "GrowthLab — Marketing Strategy Simulator",
    slug: "growthlab-marketing-strategy-simulator",
    tagline: "13 KPIs. One funnel. Break the budget in a simulator before you break it for real.",
    category: "technical",
    thumbnailUrl: "/images/gtm_implementation.png",
    coverUrl: "/images/gtm_implementation.png",
    summary: "Marketers learn CPM, CTR and ROAS as separate numbers on separate dashboards. In a real account they move together — and that's where the money hides. GrowthLab is a full-stack campaign simulator where my computer science degree and my marketing training finally share a screen.",
    metrics: [
      { label: "Funnel KPIs Modelled", value: "13" },
      { label: "Core Modules", value: "A/B + Scoring" },
      { label: "Stack", value: "Full-Stack" }
    ],
    techStack: ["Next.js", "React", "TypeScript", "Prisma"],
    challenge: "A cheaper CPM can hide a worse conversion rate. A better CTR can still lose money. Most people only discover these trade-offs after the budget is spent — because no dashboard shows the whole funnel reacting at once.",
    solution: "The full impression-to-revenue funnel modelled through 13 marketing KPIs — CPM, CTR, CPC, CVR, CPA, ROAS and more. A/B testing and campaign scoring modules that compare variants on ROAS, CPA and budget efficiency. Configurable industry scenarios. Type-safe end to end with Next.js, TypeScript and Prisma.",
    outcome: "A working tool for stress-testing budget decisions before they cost anything. The lesson: every metric is a lever on every other metric — you can't optimise one in isolation.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  },
  {
    id: "issac-luxe",
    title: "Issac Luxe — Healthcare Performance Marketing",
    slug: "issac-luxe-healthcare-performance-marketing",
    tagline: "In healthcare, trust converts before the offer does. I built the whole funnel around that.",
    category: "campaign",
    thumbnailUrl: "/images/landing_page.png",
    coverUrl: "/images/landing_page.png",
    summary: "Healthcare ads that read like retail ads get scrolled past by exactly the people they're meant for. For Issac Luxe, I owned the full funnel solo — research, Meta Ads setup, landing pages and tracking — and designed every step to answer doubt before asking for details.",
    metrics: [
      { label: "Sector", value: "Healthcare" },
      { label: "Ad Channel", value: "Meta Ads" },
      { label: "Tracking", value: "GA4 + GTM" }
    ],
    techStack: ["Meta Ads", "WordPress", "HTML", "CSS", "JavaScript", "GA4", "GTM", "Meta Pixel", "Zapier", "Google Sheets"],
    challenge: "Healthcare audiences are cautious by default. A generic ad-to-form funnel asks for personal details before earning any trust — and cautious users leave. The targeting had to be precise. The landing page had to do the reassuring.",
    solution: "Independent healthcare market, competitor and audience research. A Meta Ads campaign configured end to end — objectives, audience targeting, budget, placements, creative. Conversion-focused landing pages built in WordPress and hand-written HTML, CSS and JavaScript, shaped by CRO principles, persuasive copywriting and funnel design.",
    outcome: "A measurable funnel: GA4, GTM and Meta Pixel for conversion tracking, with every lead captured straight into Google Sheets through Zapier. The insight: in high-trust categories, the landing page isn't a form — it's the reassurance.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  },
  {
    id: "careyogis",
    title: "CareYogis — Healthcare Marketing Research & Content Strategy",
    slug: "careyogis-healthcare-content-strategy",
    tagline: "Content calendars are easy to fill. I built one where every post earns its slot.",
    category: "strategy",
    thumbnailUrl: "/images/bewakoof_content.png",
    coverUrl: "/images/bewakoof_content.png",
    summary: "Most healthcare content is written for the brand, not the patient — awareness posts that inform nobody and convert no one. For CareYogis, I started with research into what customers actually worry about, then built a content strategy that meets them at each stage of their decision.",
    metrics: [
      { label: "Journey Stages Mapped", value: "3" },
      { label: "Channels", value: "Organic + Paid" },
      { label: "Deliverable", value: "Content Calendar" }
    ],
    techStack: ["Market Research", "Competitor Analysis", "Audience Research", "Customer Journey Mapping", "Content Strategy"],
    challenge: "A full calendar isn't the same as a working one. Without knowing what motivates patients and what keeps them hesitating, content fills slots but builds no trust — and in healthcare, trust is the whole conversion.",
    solution: "Evidence-based healthcare market, competitor and audience research to surface customer motivations, pain points and content gaps. Customer journeys mapped across awareness, consideration and conversion. Every content idea tied to the journey stage it serves.",
    outcome: "A research-backed content strategy and an actionable content calendar spanning organic and paid channels. The lesson: content strategy is just customer research with a publishing schedule.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  },
  {
    id: "credora",
    title: "Credora — Paid Advertising Campaign in ChatGPT",
    slug: "credora-chatgpt-paid-advertising",
    tagline: "ChatGPT Ads has no playbook yet. I launched a campaign on it anyway.",
    category: "campaign",
    thumbnailUrl: "/images/midjourney_automation.png",
    coverUrl: "/images/midjourney_automation.png",
    summary: "Every ad platform rewards the people who learn it before it gets crowded. For Credora, a digital education brand, I independently configured and launched a paid campaign inside ChatGPT — a channel most marketers haven't run a single ad on.",
    metrics: [
      { label: "Ad Platform", value: "ChatGPT Ads" },
      { label: "Vertical", value: "EdTech" },
      { label: "Execution", value: "End-to-End" }
    ],
    techStack: ["ChatGPT Ads", "Campaign Planning", "Ad Copywriting", "Creative Strategy", "Budget Allocation"],
    challenge: "Conversational AI ads have no established best practices. The ad doesn't interrupt a feed — it appears inside a conversation, so relevance to context matters more than reach. Social-media instincts don't transfer cleanly.",
    solution: "Campaign configured end to end — objectives, budget, ad groups, contextual hints, ad copy and creative assets — on a platform where the conversation, not the demographic, does the targeting.",
    outcome: "A live campaign on an emerging ad platform, and first-mover experience with how AI-assistant advertising differs from social and search. The insight: new channels reward the people willing to learn them before the case studies exist.",
    featured: true,
    bentoSpan: "col-span-1 row-span-1"
  }
];
