import React from 'react';
import { SilhouetteHero } from '@/components/sections/hero/SilhouetteHero';
import { WorkDrum } from '@/components/sections/work/WorkDrum';
import { ProductScroll } from '@/components/sections/store/ProductScroll';
import { HowIWork } from '@/components/sections/process/HowIWork';
import { RecruiterFile } from '@/components/sections/story/RecruiterFile';
import { SkillBand } from '@/components/sections/skills/SkillBand';
import { CertWall } from '@/components/sections/certs/CertWall';
import { Ending } from '@/components/sections/contact/Ending';
import { FileNav } from '@/components/nav/FileNav';

export const HomePage: React.FC = () => (
  <>
    <FileNav />
    <main className="relative w-full">
      <SilhouetteHero />
      <RecruiterFile />
      <HowIWork />
      <SkillBand />
      <WorkDrum />
      <CertWall />
      <ProductScroll />
    </main>
    <Ending />
  </>
);
