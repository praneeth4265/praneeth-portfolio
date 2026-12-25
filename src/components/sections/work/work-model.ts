import { projectsData } from '@/data/projects';
import type { Project, ProjectCategory } from '@/data/projects';

/** View model for the work drum: short frame names and role lines from the resume-backed data. */
export interface WorkFrame {
  id: string;
  name: string;
  role: string;
  kind: string;
  line: string;
  image: string;
  metrics: Project['metrics'];
  tools: string[];
  liveUrl?: string;
  file: string;
}

const KIND: Record<ProjectCategory, string> = {
  creative: 'Side project',
  strategy: 'Strategy',
  campaign: 'Paid campaign',
  technical: 'Engineering',
};

export const workFrames: WorkFrame[] = projectsData.map((p) => {
  const [name, role = ''] = p.title.split(' — ');
  return {
    id: p.id,
    name,
    role,
    kind: KIND[p.category],
    line: p.tagline,
    // Screenshots of the real deliverables (landing pages, the GrowthLab app, the CareYogi plan), 1600x1000 WebP.
    image: `/images/work/${p.id}.webp`,
    metrics: p.metrics.slice(0, 3),
    tools: p.techStack.slice(0, 4),
    liveUrl: p.liveUrl,
    file: `${p.id}.frame`,
  };
});
