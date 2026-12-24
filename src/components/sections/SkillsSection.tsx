import React, { useState, useMemo } from 'react';
import { SectionWrapper } from '@/components/ui/SectionWrapper';
import { Container } from '@/components/ui/Container';
import { skillsData } from '@/data/skills';
import type { SkillItem } from '@/data/skills';
import { motion } from 'motion/react';
import {
  BarChart3,
  Cpu,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Terminal,
  Globe,
  LayoutGrid,
  Database,
  Search,
  Target,
  TrendingUp,
  Users,
  ShoppingBag,
  Zap,
  Brain,
  Layers,
  Flame,
  Layout,
  PenTool
} from 'lucide-react';
import { Masonry } from '@/components/reactbits/cards/Masonry';
import type { MasonryItemDef } from '@/components/reactbits/cards/Masonry';

// Curated Lucide icons for every discipline
const ICON = "w-5 h-5 sm:w-6 sm:h-6";
const SKILL_ICON_MAP: Record<string, React.ReactNode> = {
  "Performance Marketing (Meta Ads & ChatGPT Ads)": <Target className={ICON} />,
  "Campaign Planning & Funnel Strategy": <Layers className={ICON} />,
  "Market Research & Competitor Analysis": <Search className={ICON} />,
  "ICPs, Buyer Personas & Audience Segmentation": <Users className={ICON} />,
  "Customer Acquisition Strategy": <Lightbulb className={ICON} />,
  "Conversion Rate Optimization & Landing Pages": <TrendingUp className={ICON} />,
  "Behavioural Psychology & Persuasion": <Brain className={ICON} />,
  "Ad Copywriting & Creative Strategy": <PenTool className={ICON} />,
  "GA4 & Conversion Event Tracking": <BarChart3 className={ICON} />,
  "Google Tag Manager & Meta Pixel": <Zap className={ICON} />,
  "Microsoft Clarity": <Flame className={ICON} />,
  "Lead Automation (Zapier, Google Sheets, Zoho CRM)": <Database className={ICON} />,
  "Shopify, Liquid & Admin GraphQL": <ShoppingBag className={ICON} />,
  "WordPress & Landing Page Builds": <Layout className={ICON} />,
  "React, Next.js, TypeScript & Node.js": <Terminal className={ICON} />,
  "HTML, CSS & JavaScript": <Globe className={ICON} />,
  "Python & SQL": <Cpu className={ICON} />
};

// Copy and Masonry sizing. Every claim points back to a resume project.
const SKILL_DETAILS_MAP: Record<string, { description: string; size: 'normal' | 'large' | 'featured' }> = {
  "Performance Marketing (Meta Ads & ChatGPT Ads)": {
    description: "Objectives, audiences, budgets, placements and creatives — configured by hand. Meta Ads for Drott Media and Issac Luxe; a live ChatGPT Ads campaign for Credora.",
    size: 'featured'
  },
  "Behavioural Psychology & Persuasion": {
    description: "Fogg Behavior Model and LIFT Model applied to real pages: value propositions, trust signals, CTA placement. The same frameworks drive merchandising and copy at Kifa Homes.",
    size: 'featured'
  },
  "Shopify, Liquid & Admin GraphQL": {
    description: "Kifa Homes runs on it: 27 products, 8 smart collections, 4 native bundles, metafield-driven product pages and custom theme iterations built with Claude Code.",
    size: 'featured'
  },
  "React, Next.js, TypeScript & Node.js": {
    description: "The CS half of the toolkit. GrowthLab — a full-stack campaign simulator modelling 13 KPIs from CPM to ROAS — is built on Next.js, React, TypeScript and Prisma.",
    size: 'featured'
  },
  "Conversion Rate Optimization & Landing Pages": {
    description: "Landing page audits and conversion-focused builds for Drott Media and Issac Luxe, with A/B testing concepts and funnel design baked in from the first draft.",
    size: 'large'
  },
  "ICPs, Buyer Personas & Audience Segmentation": {
    description: "Who the ad is for comes before what it says. ICPs and buyer personas built from market, competitor and audience research for B2B and healthcare brands.",
    size: 'large'
  },
  "GA4 & Conversion Event Tracking": {
    description: "Conversion events defined before a rupee is spent, so every campaign has a data trail. Set up across the Drott Media and Issac Luxe projects.",
    size: 'large'
  },
  "Campaign Planning & Funnel Strategy": {
    description: "Full-funnel plans that map awareness, consideration and conversion to the right objective, audience and budget at each stage.",
    size: 'large'
  },
  "Market Research & Competitor Analysis": {
    description: "Evidence-based research into customer motivations, pain points and competitor gaps — the starting point of every project, from CareYogis to Kifa Homes.",
    size: 'large'
  },
  "Ad Copywriting & Creative Strategy": {
    description: "Persuasive ad copy and creative direction written against a persona, not a template.",
    size: 'normal'
  },
  "Customer Acquisition Strategy": {
    description: "Turning research into a plan for where customers come from and what it costs to get them.",
    size: 'normal'
  },
  "Google Tag Manager & Meta Pixel": {
    description: "Tag setups that send clean conversion data to both GA4 and Meta.",
    size: 'normal'
  },
  "Microsoft Clarity": {
    description: "Heatmaps and session recordings to see where visitors hesitate before changing a page.",
    size: 'normal'
  },
  "Lead Automation (Zapier, Google Sheets, Zoho CRM)": {
    description: "Lead-capture workflows with pipeline stages and qualification criteria, so sales sees every lead the moment it lands.",
    size: 'normal'
  },
  "WordPress & Landing Page Builds": {
    description: "WordPress and Divi landing pages built and tracked end to end. Certified in WordPress Web Designing.",
    size: 'normal'
  },
  "HTML, CSS & JavaScript": {
    description: "Custom landing page code when a page builder isn't enough — used on the Issac Luxe pages.",
    size: 'normal'
  },
  "Python & SQL": {
    description: "The data side of the CS degree, for when a spreadsheet stops being enough.",
    size: 'normal'
  }
};

export const SkillsSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'masonry' | 'grid'>('masonry');

  const categories = [
    { id: 'All', label: 'All Capabilities', icon: Sparkles },
    { id: 'Technical & CS', label: 'Technical & Full Stack', icon: Terminal },
    { id: 'Marketing Strategy', label: 'Marketing Strategy', icon: Lightbulb },
    { id: 'Analytics & Data', label: 'Analytics & Attribution', icon: BarChart3 },
    { id: 'Creative & UX', label: 'Creative & UX Engineering', icon: Cpu },
  ];

  const filteredSkills: SkillItem[] = useMemo(() => {
    return selectedCategory === 'All'
      ? skillsData
      : skillsData.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  const masonryItems: MasonryItemDef[] = useMemo(() => {
    return filteredSkills.map((skill) => {
      const details = SKILL_DETAILS_MAP[skill.name] || {
        description: "Engineered for high-impact execution, combining rigorous technical standards with psychological marketing principles.",
        size: 'normal' as const
      };

      return {
        id: skill.name,
        title: skill.name,
        category: skill.category,
        level: skill.level,
        highlighted: skill.highlighted,
        icon: SKILL_ICON_MAP[skill.name] || <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />,
        description: details.description,
        size: details.size
      };
    });
  }, [filteredSkills]);

  return (
    <SectionWrapper id="skills" theme="light" withTopBorder>
      <Container>
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAFAFF] border border-[#DDE0F0] text-[#4F46E5] text-xs font-bold uppercase tracking-wider shadow-sm font-mono">
            <ShieldCheck size={14} />
            <span>THE DUAL-ENGINE CAPABILITY</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-[#09090F]">
            Two disciplines. Zero translation layers.
          </h2>
          <p className="text-base md:text-lg text-[#2D2B4A]">
            I build the technical infrastructure that makes marketing campaigns mathematically profitable. These are the skills, frameworks, and tools I deploy to eliminate CAC leaks and scale returns.
          </p>

          {/* View Toggle */}
          <div className="flex items-center justify-center pt-2">
            <div className="inline-flex p-1 rounded-xl bg-[#F2F3FC] border border-[#DDE0F0] shadow-inner font-mono">
              <button
                onClick={() => setViewMode('masonry')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'masonry'
                    ? 'bg-[#09090F] text-[#FAFAFF] shadow-md'
                    : 'text-[#2D2B4A] hover:text-[#09090F]'
                }`}
              >
                <LayoutGrid size={14} className={viewMode === 'masonry' ? 'text-[#4F46E5]' : ''} />
                <span>Masonry Gallery</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'grid'
                    ? 'bg-[#09090F] text-[#FAFAFF] shadow-md'
                    : 'text-[#2D2B4A] hover:text-[#09090F]'
                }`}
              >
                <Globe size={14} className={viewMode === 'grid' ? 'text-[#4F46E5]' : ''} />
                <span>Classic Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all duration-300 font-mono ${
                  isActive
                    ? 'bg-[#4F46E5] text-white shadow-lg shadow-[#4F46E5]/20 scale-105'
                    : 'bg-[#FAFAFF] border border-[#DDE0F0] text-[#2D2B4A] hover:text-[#09090F] hover:border-[#4F46E5]'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-white' : 'text-[#4F46E5]'} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Display Area: Masonry Gallery vs Classic Grid */}
        {viewMode === 'masonry' ? (
          <div className="w-full">
            <Masonry
              items={masonryItems}
              columns={{
                default: 3,
                1280: 3,
                1024: 2,
                768: 2,
                640: 1
              }}
              gap={22}
            />
          </div>
        ) : (
          /* Classic Capabilities Grid */
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filteredSkills.map((skill, idx) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
                key={skill.name}
                className={`p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
                  skill.highlighted
                    ? 'bg-[#FAFAFF] border-[#4F46E5] shadow-md shadow-[#4F46E5]/10'
                    : 'bg-[#FAFAFF] border-[#DDE0F0] hover:border-[#6B6880] shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1E1B4B] px-2 py-0.5 rounded bg-[#F2F3FC] border border-[#DDE0F0] font-mono">
                      {skill.category}
                    </span>
                    <h3 className="text-base font-bold text-[#09090F] mt-2">
                      {skill.name}
                    </h3>
                  </div>
                  {skill.level !== undefined && (
                    <span className="text-sm font-black font-mono text-[#4F46E5]">
                      {skill.level}%
                    </span>
                  )}
                </div>

                {/* Progress Bar — only when a real score exists */}
                {skill.level !== undefined && (
                  <div className="w-full h-2 rounded-full bg-[#F2F3FC] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease: 'easeOut', delay: idx * 0.04 }}
                      className={`h-full rounded-full ${
                        skill.highlighted
                          ? 'bg-[#4F46E5]'
                          : 'bg-[#1E1B4B]'
                      }`}
                    />
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </Container>
    </SectionWrapper>
  );
};
