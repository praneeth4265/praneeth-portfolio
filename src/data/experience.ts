export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  description: string;
  achievements: string[];
}

export const experienceData: ExperienceItem[] = [
  {
    id: "exp-kifa",
    role: "Founder — E-commerce & Growth",
    company: "Kifa Homes (kifahome.store)",
    period: "Ongoing",
    location: "Hyderabad, India",
    description: "My own D2C store, built and run end to end. Every merchandising call, every line of copy and every theme change is mine to make — and mine to measure.",
    achievements: [
      "Founded and launched a Shopify storefront with 27 products, 8 smart collections, 4 native product bundles and margin-conscious offers.",
      "Applied behavioural psychology, mental models and persuasion frameworks to merchandising, copy and storefront design.",
      "Directed AI-assisted development with Claude Code and the Shopify Admin GraphQL API for catalogue operations, metafield-driven product pages and custom theme iterations.",
      "Laid growth foundations: product research, competitor analysis, unit-economics modelling, SEO and a phased GA4, GTM and Meta measurement roadmap."
    ]
  },
  {
    id: "exp-digitalnest",
    role: "Post Graduate Program — Digital Marketing & Generative AI",
    company: "Digital Nest",
    period: "May 2026 — Present",
    location: "Hyderabad, India",
    description: "300+ hours of marketing practice on real brand briefs. Meta Ads, GA4 and WordPress modules are done; e-commerce and advanced digital marketing are in progress.",
    achievements: [
      "Built full-funnel Meta Ads and CRO strategies for Drott Media (B2B) and Issac Luxe (healthcare) as practical projects.",
      "Set up conversion tracking with GA4, GTM and Meta Pixel, and lead workflows through Zapier, Google Sheets and Zoho CRM.",
      "Certified in Google Ads, Meta Ads, Conversion Rate Optimization and WordPress Web Designing."
    ]
  },
  {
    id: "exp-neuralnexus",
    role: "Events Head",
    company: "NeuralNexus Club, CBIT",
    period: "Student Technical Club",
    location: "Hyderabad, India",
    description: "My first real marketing job, before I called it that: getting people to show up.",
    achievements: [
      "Led planning, promotion and execution of technical and AI-focused events.",
      "Coordinated design, technical and operations teams, and managed student outreach.",
      "Supported sponsor communication and partnerships."
    ]
  },
  {
    id: "exp-cbit",
    role: "B.E. Computer Science Engineering — AI & ML",
    company: "Chaitanya Bharathi Institute of Technology (CBIT)",
    period: "Nov 2022 — May 2026",
    location: "Hyderabad, India",
    description: "Where the systems thinking started. Four years of code that now powers the marketing side — from tracking setups to the GrowthLab simulator.",
    achievements: [
      "Graduated with a CGPA of 7.7/10.",
      "Built GrowthLab, a full-stack paid-social campaign simulator in Next.js, React, TypeScript and Prisma that models 13 marketing KPIs.",
      "Oracle Cloud Infrastructure 2025 AI Foundations Associate; HackerRank Software Engineer Intern certification; Internshala Full Stack Web Development training."
    ]
  }
];
