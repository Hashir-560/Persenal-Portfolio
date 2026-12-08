import portfolioPreview from '../assets/images/project_portfolio_preview_1795783532454.jpg';
import framestudioPreview from '../assets/images/project_framestudio_preview_1795783532106.jpg';
import aiVideoStudioPreview from '../assets/images/project_aivideostudio_preview_1795783533279.jpg';

export interface HeroRole {
  index: string;
  counter: string;
  descriptor: string;
  lineOnePrefix: string;
  lineOneAccent?: string;
  lineTwoWord: string;
}

export interface HeroMetric {
  label: string;
  value: string;
  sub: string;
  liveDot?: boolean;
}

export interface ProjectEntry {
  id: string;
  index: string;
  categoryTag: string;
  badgeTopLeft: string;
  status: string;
  title: string;
  description: string;
  technologies: string[];
  url: string | null;
  ctaLabel: string;
  previewImage: string | null;
  previewAlt: string;
  layoutReversed?: boolean;
  isUserAdded?: boolean;
}

export interface InterestEntry {
  index: string;
  title: string;
  tag: string;
  description: string;
}

export interface SkillEntry {
  name: string;
  tag: string;
  detail?: string;
}

export interface SocialSlot {
  id: string;
  index: string;
  label: string;
  placeholder: string;
  url: string | null;
  highlight?: boolean;
}

export const SITE_PROFILE = {
  monogram: 'HASHIR',
  fullName: 'HASHIR',
  location: 'HYDERABAD, PAKISTAN',
  locationShort: 'HYDERABAD, PK',
  availabilityHeader: 'AVAILABLE FOR SELECTIVE ROLES · HYDERABAD, PK',
  heroIntroWords: [
    'I',
    'build',
    'thoughtful',
    'web',
    'experiences',
    'and',
    'practical',
    'software,',
    'turning',
    'ideas',
    'into',
    'clean,',
    'functional',
    'digital',
    'products.',
  ],
  aboutHeadlinePrefix: "HI, I'M",
  aboutHeadlineName: 'HASHIR.',
  aboutRoleSummary: 'Computer Science Student based in Hyderabad, Pakistan.',
  aboutBio:
    'Holding an Intermediate in Computer Science (ICS). Focused primarily on backend-oriented web applications, scalable client-server communication, and practical, intuitive software interface development.',
  portraitUrl: null as string | null,
  specialtyTitle: 'SPECIALTY',
  specialtyTag: 'MERN / FULL-STACK',
  specialtyNote:
    'Emphasizing clean controller structures, secure schemas, reusable component interfaces, and clean documentation habits.',
  lifestyleKicker: 'LIFESTYLE & ROUTINES',
  lifestyleHeadline: 'Disciplined curiosity beyond the code editor.',
  lifestyleSubhead:
    'I view software development as a natural extension of structural order, quiet focus, and ongoing intellectual synthesis.',
  email: 'hashirghouri839@gmail.com',
  emailDescription:
    'Open for software developer roles, full-stack commissions, or architectural inquiries.',
  phone: '03713226364',
  phoneDescription:
    'Direct mobile contact & messaging for urgent matters. Based in Hyderabad, Sindh, Pakistan (PKT / GMT+5).',
  workingHours: 'ACTIVE WORK HOURS · 10:00 TO 22:00 PKT',
};

export const HERO_ROLES: HeroRole[] = [
  {
    index: '01',
    counter: '01 / 03',
    descriptor: 'FULL-STACK ARCHITECTURE',
    lineOnePrefix: 'MERN',
    lineOneAccent: 'STACK',
    lineTwoWord: 'DEVELOPER',
  },
  {
    index: '02',
    counter: '02 / 03',
    descriptor: 'SYSTEMS & TOOLING',
    lineOnePrefix: 'SOFTWARE',
    lineTwoWord: 'BUILDER',
  },
  {
    index: '03',
    counter: '03 / 03',
    descriptor: 'PIPELINES & WORKFLOWS',
    lineOnePrefix: 'AI',
    lineOneAccent: 'AUTOMATION',
    lineTwoWord: 'BUILDER',
  },
];

export const HERO_METRICS: HeroMetric[] = [
  {
    label: '01 · DOMAIN',
    value: 'Web Systems',
    sub: 'Full-Stack MERN',
  },
  {
    label: '02 · DISCIPLINE',
    value: 'Engineering',
    sub: 'CS Undergrad · Hyderabad',
  },
  {
    label: '03 · PERFORMANCE',
    value: 'Low-Latency',
    sub: 'Performant Node & REST',
  },
  {
    label: '04 · AVAILABILITY',
    value: 'Active Now',
    sub: 'Available for Projects',
    liveDot: true,
  },
];

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'hashir-portfolio',
    index: '01',
    categoryTag: 'Web Experience',
    badgeTopLeft: 'Portfolio',
    status: 'Live Build',
    title: "Hashir's Portfolio",
    description:
      'My personal developer portfolio website. Crafted as a high-fidelity digital presence exploring editorial typography, responsive fluidity, and structured hierarchy.',
    technologies: ['React', 'Tailwind CSS', 'Motion', 'UI Architecture'],
    url: null,
    ctaLabel: 'VIEW DETAILS',
    previewImage: portfolioPreview,
    previewAlt: "Preview showcase of Hashir's personal developer portfolio interface",
  },
  {
    id: 'framestudio',
    index: '02',
    categoryTag: 'Web Tooling',
    badgeTopLeft: 'Canvas Engine',
    status: 'Active Dev',
    title: 'FrameStudio',
    description:
      'A modern software interface built for creative workflows and video timeline manipulation. Focused on responsive canvas rendering, low-latency UI states, and modular architecture.',
    technologies: ['React', 'Node.js', 'Express', 'Canvas API', 'REST Services'],
    url: null,
    ctaLabel: 'VIEW DETAILS',
    previewImage: framestudioPreview,
    previewAlt: 'FrameStudio multi-track timeline video workspace interface preview',
    layoutReversed: true,
  },
  {
    id: 'ai-video-studio',
    index: '03',
    categoryTag: 'AI Automation',
    badgeTopLeft: 'Pipeline',
    status: 'Research & R&D',
    title: 'AI Video Studio',
    description:
      'Software engineering exploration into generative video orchestration. Integrating node-graph execution pipelines, background render task queues, and clean operator controls.',
    technologies: ['Python', 'FastAPI', 'React Frontend', 'Node Architecture'],
    url: null,
    ctaLabel: 'VIEW DETAILS',
    previewImage: aiVideoStudioPreview,
    previewAlt: 'AI Video Studio node-graph orchestration pipeline preview',
  },
];

export const INTERESTS: InterestEntry[] = [
  {
    index: '01',
    title: 'READING',
    tag: 'THEORY & DISCIPLINE',
    description:
      'Deep dives into systems architecture, clean design theory, and technical essays that explore enduring engineering patterns.',
  },
  {
    index: '02',
    title: 'LISTENING TO MUSIC',
    tag: 'AUDITORY FOCUS',
    description:
      'Ambient soundscapes, atmospheric synth, and rhythmic instrumental music tailored for uninterrupted coding sessions and mental clarity.',
  },
  {
    index: '03',
    title: 'TRAVELLING',
    tag: 'REGIONAL TEXTURE',
    description:
      'Experiencing local textures, historical craftsmanship, and urban spaces across Pakistan that inspire visual rhythm and proportion.',
  },
  {
    index: '04',
    title: 'WRITING',
    tag: 'SYNTHESIS',
    description:
      'Capturing personal engineering notes, modular software blueprints, and structured documentation for future builds.',
  },
];

export const PRACTISED_SKILLS: SkillEntry[] = [
  { name: 'HTML5 & Semantic Web', tag: 'STANDARDS' },
  { name: 'Modern CSS & Tailwind Architecture', tag: 'LAYOUTS' },
  { name: 'JavaScript (ES6+)', tag: 'CORE RUNTIME' },
  { name: 'React & Component Systems', tag: 'INTERFACE' },
  { name: 'Node.js & Express.js', tag: 'BACKEND' },
  { name: 'MongoDB & Document Modeling', tag: 'PERSISTENCE' },
  { name: 'REST APIs & Backend Foundations', tag: 'SERVICES' },
  { name: 'Git & GitHub Version Control', tag: 'WORKFLOW' },
];

export const LEARNING_SKILLS: SkillEntry[] = [
  {
    name: 'Python for Automation & Scripting',
    detail: 'Task orchestration, data parsing & workflow tooling',
    tag: 'ACTIVE STUDY',
  },
  {
    name: 'Django & FastAPI Frameworks',
    detail: 'High-throughput asynchronous endpoints',
    tag: 'PROTOTYPING',
  },
  {
    name: 'Advanced Auth & Authorization',
    detail: 'Stateless JWT, token rotation & OAuth2 protocols',
    tag: 'INTEGRATION',
  },
  {
    name: 'Distributed Full-Stack Patterns',
    detail: 'Message brokers, caching layers & modular services',
    tag: 'RESEARCH',
  },
];

export const SOCIAL_SLOTS: SocialSlot[] = [
  {
    id: 'github',
    index: '01 · GITHUB',
    label: 'GITHUB PROFILE',
    placeholder: 'GITHUB — COMING SOON',
    url: null,
    highlight: true,
  },
  {
    id: 'linkedin',
    index: '02 · LINKEDIN',
    label: 'LINKEDIN',
    placeholder: 'LINKEDIN — COMING SOON',
    url: null,
  },
  {
    id: 'social',
    index: '03 · X / SOCIAL',
    label: 'X / SOCIAL',
    placeholder: 'X / SOCIAL — COMING SOON',
    url: null,
  },
];
