export const SITE = {
  name: 'Swayam Prakash Yadav',
  short: 'Swayam',
  description: 'Backend systems, security tools and working demos by Swayam Prakash Yadav, a cyber security student at VIT Vellore.',
  github: 'https://github.com/swayam5342',
  linkedin: 'https://www.linkedin.com/in/swayam5342',
  blog: 'https://blog.swayam.li',
  /** Leave empty to keep the address off the site. */
  email: '',
};

/** The four subjects, surface of the rock first. Each has its own cover pattern. */
export const SUBJECTS = [
  { id: 'ai', name: 'AI tools', pattern: 'ripples' },
  { id: 'backend', name: 'Backend', pattern: 'blocks' },
  { id: 'security', name: 'Security', pattern: 'territories' },
  { id: 'systems', name: 'Systems', pattern: 'grid' },
] as const;

export type SubjectId = (typeof SUBJECTS)[number]['id'];
export const SUBJECT_IDS = SUBJECTS.map((s) => s.id) as [SubjectId, ...SubjectId[]];
export const subject = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)!;

export const showDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
