/**
 * Single source of truth for identity, links and contact details.
 * Only facts from the portfolio brief and Nilesh's resume belong here.
 * Never add a phone number.
 */
export const site = {
  name: 'Nilesh Pradhan',
  role: 'Backend-focused software engineer and student',
  roleShort: 'Backend engineer & student',
  location: 'Mumbai, Maharashtra, India',
  locationShort: 'Mumbai, India',
  timeZone: 'Asia/Kolkata',
  oneLiner: 'I build backend systems and measure how they behave.',
  email: 'nileshk131313@gmail.com',
  metaDescription:
    'Nilesh Pradhan is a backend-focused software engineer and student in Mumbai. He builds backend systems and measures how they behave.',
  links: {
    github: 'https://github.com/Valton13',
    linkedin: 'https://www.linkedin.com/in/nilesh-prdhan-74b053357',
    leetcode: 'https://leetcode.com/u/valton_13',
    resume: '/resume.pdf',
    llms: '/llms.txt',
    codesightLive: 'https://codesight-latest.onrender.com/',
  },
} as const;

export const experience = [
  'Backend Development Intern · Edu-Lab · Mumbai · April – June 2025',
  'Fixed OTP login failures (Python, Flask, Redis), cutting failed sign-ins from about 18% to under 2% for 2,000+ monthly active users.',
  'Reworked cookie-based session handling, reducing session-related support tickets by about 35%.',
  'Added a Redis-backed rate limiter on OTP endpoints (5 requests per minute per phone number), reducing SMS spend by about 20%.',
  'Validated and loaded 10,000+ student and course records into the production PostgreSQL database.',
] as const;

export const nav = [
  { label: 'Demo', href: '/#demo' },
  { label: 'Work', href: '/#work' },
  { label: 'Numbers', href: '/#numbers' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;
