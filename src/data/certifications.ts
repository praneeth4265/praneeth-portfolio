export interface Certification {
  title: string;
  issuer: string;
  /** As the resume gives it; the Digital Nest ones carry no date there, so none here. */
  date?: string;
  /** A short mark for the seal. */
  mark: string;
  track: 'marketing' | 'engineering';
}

// Every entry is from the "Certifications" section of the resume: marketing first, then
// engineering, newest first.
export const certifications: Certification[] = [
  { title: 'Google Ads Certification', issuer: 'Digital Nest', mark: 'GA', track: 'marketing' },
  { title: 'Meta Ads Certification', issuer: 'Digital Nest', mark: 'MA', track: 'marketing' },
  { title: 'Conversion Rate Optimization Certification', issuer: 'Digital Nest', mark: 'CRO', track: 'marketing' },
  { title: 'WordPress Web Designing Certificate', issuer: 'Digital Nest', date: '2026', mark: 'WP', track: 'marketing' },
  { title: 'Oracle Cloud Infrastructure 2025 AI Foundations Associate', issuer: 'Oracle University', date: 'Apr 2025', mark: 'AI', track: 'engineering' },
  { title: 'Software Engineer Intern Role Certification', issuer: 'HackerRank', date: 'Oct 2024', mark: 'SE', track: 'engineering' },
  { title: 'Full Stack Web Development Training, 8 weeks', issuer: 'Internshala', date: 'Dec 2023', mark: 'FS', track: 'engineering' },
];
