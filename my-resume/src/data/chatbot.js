/**
 * @file chatbot.js
 * @description Conversation content and matching logic for the Kaif Assistant.
 *
 * Voice: the assistant speaks for itself in the first person ("I can walk you
 * through...") and always refers to Kaif in the third person ("Kaif built...").
 *
 * There is no AI model behind it. Answers are written here or assembled from
 * the portfolio data in ./portfolio.js, so figures stay in sync with the page.
 * To connect a real model later, replace `resolveText` with a call to your own
 * server (never put an API key in browser code).
 *
 * An answer is `{ text: string[], list?: string[], links?: { label, href }[] }`.
 * An entry is a question the assistant can answer; entries with `hidden: true`
 * are reachable only by typing (they never appear as buttons).
 */

import {
  PERSONAL,
  EXPERIENCE,
  EDUCATION,
  PROJECT_GROUPS,
  TECH_CATEGORIES,
  CURRENTLY_LEARNING,
  ACHIEVEMENTS,
  ROLES,
} from './portfolio';

export const ASSISTANT_NAME = 'Kaif Assistant';

const FIRST_NAME = PERSONAL.name.split(' ')[0];

/** Shown in the welcome card at the top of the chat */
export const WELCOME = {
  title: `Hi, I'm ${ASSISTANT_NAME}!`,
  text: `I can walk you through ${FIRST_NAME}'s experience, projects, skills and awards, or point you to the best way to reach him. What would you like to know?`,
  action: { label: `Contact ${FIRST_NAME}`, href: `mailto:${PERSONAL.email}` },
};

export const CATEGORIES = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'awards', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const stripHtml = (html) => html.replace(/<[^>]+>/g, '');
const oneLine = (text) => text.replace(/\s*\n\s*/g, ' ');
const shortTitle = (title) => title.split(' — ')[0];
const withArticle = (phrase) => `${/^[aeiou]/i.test(phrase) ? 'an' : 'a'} ${phrase}`;
const joinWords = (items) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
const startOf = (duration) => duration.split(' — ')[0];
const spanOf = (duration) => duration.replace(' — ', ' to ');

const ALL_PROJECTS = PROJECT_GROUPS.flatMap((group) =>
  group.projects.map((project) => ({ ...project, group })),
);

const projectLinks = (project) => [
  { label: 'GitHub', href: project.github },
  ...(project.live ? [{ label: 'Live demo', href: project.live }] : []),
];

const emailLink = { label: 'Email', href: `mailto:${PERSONAL.email}` };
const contactLinks = [
  emailLink,
  { label: 'LinkedIn', href: PERSONAL.linkedin },
  { label: 'GitHub', href: PERSONAL.github },
  { label: 'LeetCode', href: PERSONAL.leetcode },
];

const skillsOf = (id, label) => {
  const category = TECH_CATEGORIES.find((c) => c.id === id);
  if (!category) return [];
  if (label) return category.subcategories?.find((s) => s.label === label)?.items ?? [];
  return category.items ?? [];
};

const [current] = EXPERIENCE;
const [degree, higherSecondary, secondary] = EDUCATION; // newest first

// ─── Keyword tables ───────────────────────────────────────────────────────────

const GENERIC_WORDS = new Set(['system', 'dashboard', 'detection', 'recognition', 'intelligent', 'assistant', 'notation', 'music']);

const PROJECT_ALIASES = {
  'intelligent node detection system': ['node detection', 'node graph', 'graph analysis'],
  'instrument recognition dashboard': ['instrument', 'instruments', 'audio classification'],
  'acm-xim envoy': ['envoy', 'acm xim', 'acm media'],
  'craft-chain': ['craft chain', 'provenance', 'blockchain', 'ethereum', 'supply chain', 'nft'],
  cartmind: ['cart mind', 'shopping agent', 'shopping'],
  raga: ['raga-aware', 'hindustani', 'music assistant'],
  swaralipi: ['music notation', 'sheet music', 'swara'],
};

const GROUP_KEYWORDS = {
  agents: ['agent', 'agents', 'agentic', 'llm projects', 'langgraph', 'fine-tuning', 'fine tuning'],
  mldl: ['vision', 'computer vision', 'cv', 'ocr', 'yolo', 'detection', 'deep learning projects', 'ml projects'],
  backend: ['backend projects', 'systems', 'fullstack', 'full stack', 'blockchain', 'real-time', 'realtime'],
};

// ─── Entries ──────────────────────────────────────────────────────────────────

const aboutEntries = [
  {
    id: 'who',
    category: 'about',
    question: 'Who is Kaif?',
    keywords: ['who is kaif', 'about kaif', 'about him', 'introduce', 'introduction', 'tell me about kaif', 'about yourself'],
    answer: {
      text: [
        `${PERSONAL.name} is an AI and backend developer who builds LLM-powered products from end to end.`,
        'He works on RAG pipelines over vector databases, AI agents that use tools, and the Django, FastAPI and Go backends that serve them, including multi-tenant APIs with async workers and real-time features. Outside of work, his projects cover LLM fine-tuning and computer vision.',
        'Would you like to hear about his experience or see what he has built?',
      ],
    },
  },
  {
    id: 'focus',
    category: 'about',
    question: 'What does he specialise in?',
    keywords: ['specialise', 'specialize', 'specialty', 'speciality', 'expertise', 'good at', 'focus', 'strength', 'strengths'],
    answer: {
      text: [`${FIRST_NAME} concentrates on three areas:`],
      list: [
        'LLM agents: AI that reasons, uses tools and acts, with a human approving the steps that matter',
        'RAG systems: retrieval pipelines over vector databases',
        'Scalable backends: multi-tenant APIs, async workers and real-time features',
      ],
    },
  },
  {
    id: 'learning',
    category: 'about',
    question: 'What is he learning now?',
    keywords: ['learning', 'learn', 'studying', 'exploring', 'currently learning', 'next'],
    answer: {
      text: [
        `Right now ${FIRST_NAME} is focused on ${CURRENTLY_LEARNING.title} ${CURRENTLY_LEARNING.subtitle}.`,
        `${CURRENTLY_LEARNING.description} You can follow the work on his GitHub.`,
      ],
      links: [{ label: 'GitHub', href: PERSONAL.github }],
    },
  },
  {
    id: 'education',
    category: 'about',
    question: 'Where did he study?',
    keywords: ['study', 'studied', 'education', 'college', 'university', 'degree', 'btech', 'b.tech', 'school', 'qualification', 'graduate', 'graduation', 'graduating'],
    answer: {
      text: [
        `${FIRST_NAME} is currently pursuing a ${degree.degree.split(' · ')[0]} in ${degree.title} at ${degree.school} (${spanOf(degree.year)}).`,
        `Before that, he completed ${higherSecondary.title.toLowerCase()} (${spanOf(higherSecondary.year)}) and ${secondary.title.toLowerCase()} (${spanOf(secondary.year)}) at ${secondary.school}.`,
      ],
    },
  },
  {
    id: 'assistant',
    category: 'about',
    question: 'Who are you?',
    keywords: ['who are you', 'what are you', 'your name', 'are you ai', 'are you a bot', 'are you real', 'bot', 'chatbot', 'assistant'],
    answer: {
      text: [
        `I'm ${ASSISTANT_NAME}, the assistant for this portfolio.`,
        `To be upfront, I'm not a live AI model. My replies are written from ${FIRST_NAME}'s portfolio, so I stick to his work, projects, skills, awards and contact details.`,
        'For anything beyond that, the quickest route is to email him directly.',
      ],
      links: [emailLink],
    },
  },
];

const workEntries = [
  ...EXPERIENCE.map((job) => ({
    id: `job-${job.company.toLowerCase()}`,
    category: 'work',
    question: `What did he do at ${job.company}?`,
    keywords: [job.company.toLowerCase()],
    answer: {
      text: [
        `At ${job.company}, ${FIRST_NAME} worked as ${withArticle(job.role)} (${spanOf(job.duration)}, ${job.location.toLowerCase()}).`,
        job.desc,
        "Here's what he did there:",
      ],
      list: job.points,
    },
  })),
  {
    id: 'current',
    category: 'work',
    question: 'What is his current role?',
    keywords: ['current', 'currently', 'present', 'role', 'job', 'working', 'position', 'employed', 'company', 'occupation', 'designation'],
    answer: {
      text: [
        `Right now ${FIRST_NAME} is working as ${withArticle(current.role)} at ${current.company}, a ${current.location.toLowerCase()} role he started in ${startOf(current.duration)}.`,
        current.desc,
        "I can share the details of what he's built there if you'd like.",
      ],
    },
  },
  {
    id: 'experience',
    category: 'work',
    question: 'Where has he worked?',
    keywords: ['experience', 'worked', 'work history', 'career', 'internship', 'intern', 'employer', 'employers', 'companies', 'previous', 'past'],
    answer: {
      text: [
        `${FIRST_NAME} has worked at ${EXPERIENCE.length === 2 ? 'two companies' : `${EXPERIENCE.length} companies`} so far, newest first:`,
      ],
      list: EXPERIENCE.map((job) => `${job.company}: ${job.role} (${spanOf(job.duration)})`),
    },
  },
  {
    id: 'impact',
    category: 'work',
    question: 'What results has he delivered?',
    keywords: ['results', 'impact', 'achieved', 'delivered', 'numbers', 'metrics', 'accomplishments', 'accomplished', 'improved', 'performance'],
    // Figures quoted from the experience bullets in portfolio.js
    answer: {
      text: ['Here are some concrete results from his work:'],
      list: [
        'Scalric: improved RAG retrieval accuracy by 25%',
        'Scalric: cut latency by 40% and LLM costs by 30%',
        'Scalric: shipped internal AI tools that save the team 15+ hours a week',
        'LexiAI: built 18+ production REST APIs across 8+ Django applications',
        'LexiAI: reduced API latency by 20%+ after optimizing 25+ SQL queries',
      ],
    },
  },
];

const projectEntries = [
  ...ALL_PROJECTS.map((project) => {
    const name = shortTitle(project.title);
    const lower = name.toLowerCase();
    const words = lower.split(/[\s-]+/).filter((w) => w.length >= 5 && !GENERIC_WORDS.has(w));
    return {
      id: `project-${lower.replace(/[^a-z0-9]+/g, '-')}`,
      category: 'projects',
      hidden: true,
      question: `Tell me about ${name}`,
      keywords: [lower, lower.replace(/-/g, ' '), ...words, ...(PROJECT_ALIASES[lower] ?? [])],
      answer: {
        text: [
          `${project.title} is ${withArticle(project.type.toLowerCase())} project${project.status ? ` (${project.status.toLowerCase()})` : ''}.`,
          project.desc,
          `It's built with ${joinWords(project.tech)}.`,
          'A few highlights:',
        ],
        list: project.highlights,
        links: projectLinks(project),
      },
    };
  }),
  {
    id: 'projects-all',
    category: 'projects',
    question: 'What has he built?',
    keywords: ['projects', 'project', 'built', 'build', 'portfolio', 'made', 'created', 'apps', 'products'],
    answer: {
      text: [
        `${FIRST_NAME} has built ${ALL_PROJECTS.length} featured projects, from LLM agents to computer vision to backend systems.`,
        "Here they are. Type any name and I'll tell you more:",
      ],
      list: ALL_PROJECTS.map((p) => `${shortTitle(p.title)}: ${p.type}`),
      links: [{ label: 'More on GitHub', href: PERSONAL.github }],
    },
  },
  ...PROJECT_GROUPS.map((group) => ({
    id: `group-${group.id}`,
    category: 'projects',
    question: `${group.label} projects`,
    keywords: GROUP_KEYWORDS[group.id] ?? [group.label.toLowerCase()],
    answer: {
      text: [`${group.label}: ${group.blurb}`, 'The projects in this area are:'],
      list: group.projects.map((p) => `${shortTitle(p.title)}: ${p.type}`),
    },
  })),
  {
    id: 'live',
    category: 'projects',
    question: 'Which have live demos?',
    keywords: ['live', 'demo', 'demos', 'deployed', 'try', 'website', 'online', 'hosted'],
    answer: {
      text: ['Several of them are live, so you can try them yourself:'],
      links: ALL_PROJECTS.filter((p) => p.live).map((p) => ({ label: shortTitle(p.title), href: p.live })),
    },
  },
];

const skillEntries = [
  {
    id: 'stack',
    category: 'skills',
    question: 'What is his tech stack?',
    keywords: ['tech stack', 'stack', 'technologies', 'technology', 'skills', 'skill', 'tools', 'tech'],
    answer: {
      text: [`${FIRST_NAME}'s toolkit covers a lot of ground. In short:`],
      list: [
        `Languages: ${joinWords(skillsOf('languages'))}`,
        `AI and ML: ${joinWords(skillsOf('ai_backend', 'AI / ML').slice(0, 5))}, and more`,
        `Backend: ${joinWords(skillsOf('ai_backend', 'Backend & Frameworks').slice(0, 5))}, and more`,
        `Cloud and DevOps: ${joinWords(skillsOf('tools').slice(0, 4))}, and more`,
      ],
    },
  },
  {
    id: 'languages',
    category: 'skills',
    question: 'Which languages does he use?',
    keywords: ['language', 'languages', 'programming', 'code in', 'coding'],
    answer: {
      text: [
        `${FIRST_NAME} writes code in ${joinWords(skillsOf('languages'))}, and he works in Golang as part of his role at ${current.company}.`,
      ],
    },
  },
  {
    id: 'ai',
    category: 'skills',
    question: 'What AI / ML does he know?',
    keywords: ['ai', 'ml', 'machine learning', 'deep learning', 'llm', 'llms', 'artificial intelligence', 'genai', 'nlp'],
    answer: { text: [`On the AI and machine learning side, ${FIRST_NAME} works with:`], list: skillsOf('ai_backend', 'AI / ML') },
  },
  {
    id: 'backend',
    category: 'skills',
    question: 'Backend and databases?',
    keywords: ['backend', 'back end', 'server', 'api', 'apis', 'database', 'databases', 'frameworks', 'framework', 'caching'],
    answer: {
      text: [`For backend work, ${FIRST_NAME} uses:`],
      list: [
        ...skillsOf('ai_backend', 'Backend & Frameworks'),
        `Databases and caching: ${joinWords(skillsOf('ai_backend', 'Databases & Caching'))}`,
      ],
    },
  },
  {
    id: 'cloud',
    category: 'skills',
    question: 'Cloud, DevOps and CS?',
    keywords: ['cloud', 'devops', 'aws', 'docker', 'deployment', 'linux', 'git', 'computer science', 'cs fundamentals', 'ci/cd'],
    answer: {
      text: [
        `On the infrastructure side, ${FIRST_NAME} has deployed on GCP with Docker and CI/CD at ${current.company}, and he has worked with AWS.`,
        'His toolbox and computer science fundamentals:',
      ],
      list: skillsOf('tools'),
    },
  },
];

const awardEntries = [
  {
    id: 'awards',
    category: 'awards',
    question: 'Has he won any awards?',
    keywords: ['award', 'awards', 'won', 'winner', 'prize', 'achievement', 'achievements', 'honors', 'honours', 'hackathon', 'competition', 'recognition'],
    answer: {
      text: [
        `Yes. ${FIRST_NAME} has been recognised at national level:`,
        ...ACHIEVEMENTS.map((a) => `${oneLine(a.title)} (${a.location}, ${a.date}). ${a.desc}`),
      ],
    },
  },
  {
    id: 'leadership',
    category: 'awards',
    question: 'What leadership roles?',
    keywords: ['leadership', 'leader', 'lead', 'chairperson', 'chair', 'acm', 'volunteer', 'responsibility', 'responsibilities', 'positions', 'synchronize', 'coordinator', 'community'],
    answer: {
      text: [
        `Beyond code, ${FIRST_NAME} has taken on a few leadership roles:`,
        ...ROLES.map((r) => `${r.title}: ${stripHtml(r.desc)}`),
      ],
    },
  },
];

const contactEntries = [
  {
    id: 'contact',
    category: 'contact',
    question: 'How can I contact him?',
    keywords: ['contact', 'reach', 'connect', 'message', 'get in touch', 'talk', 'linkedin', 'github', 'leetcode', 'social'],
    answer: {
      text: [`The easiest way to reach ${FIRST_NAME} is email or LinkedIn. Here are all his links:`],
      links: contactLinks,
    },
  },
  {
    id: 'email',
    category: 'contact',
    question: 'What is his email?',
    keywords: ['email', 'e-mail', 'mail', 'gmail', 'address'],
    answer: {
      text: [`You can email ${FIRST_NAME} at ${PERSONAL.email}.`],
      links: [{ label: 'Send an email', href: `mailto:${PERSONAL.email}` }],
    },
  },
  {
    id: 'hire',
    category: 'contact',
    question: 'Can I work with him?',
    keywords: ['hire', 'hiring', 'recruit', 'collaborate', 'collaboration', 'opportunity', 'opportunities', 'freelance', 'available', 'availability', 'open to work', 'offer', 'job offer', 'work with'],
    answer: {
      text: [
        `If you have a role or project in mind, the best next step is to message ${FIRST_NAME} directly.`,
        'A short email or LinkedIn note about what you need works well.',
      ],
      links: [emailLink, { label: 'LinkedIn', href: PERSONAL.linkedin }],
    },
  },
];

// Small talk: typed only
const smallTalkEntries = [
  {
    id: 'hello',
    category: 'about',
    hidden: true,
    question: 'Hello',
    keywords: ['hi', 'hii', 'hiii', 'hello', 'hey', 'heya', 'yo', 'hola', 'namaste', 'good morning', 'good afternoon', 'good evening', 'sup'],
    answer: {
      text: [
        'Hello! Good to see you here.',
        `What would you like to know about ${FIRST_NAME}: his experience, projects, skills, or how to get in touch?`,
      ],
    },
  },
  {
    id: 'thanks',
    category: 'about',
    hidden: true,
    question: 'Thanks',
    keywords: ['thanks', 'thank you', 'thx', 'ty', 'great', 'awesome', 'nice', 'cool', 'good job', 'perfect'],
    answer: { text: [`You're welcome! Is there anything else you'd like to know about ${FIRST_NAME}?`] },
  },
  {
    id: 'bye',
    category: 'about',
    hidden: true,
    question: 'Bye',
    keywords: ['bye', 'goodbye', 'see you', 'cya', 'later', 'good night'],
    answer: { text: [`Thanks for stopping by! Come back any time, and feel free to get in touch with ${FIRST_NAME}.`] },
  },
  {
    id: 'help',
    category: 'about',
    hidden: true,
    question: 'Help',
    keywords: ['help', 'what can you do', 'options', 'menu', 'commands', 'what can i ask'],
    answer: {
      text: ['Happy to help. You can ask me about:'],
      list: [`${FIRST_NAME} and his education`, 'Work experience and results', 'Projects and live demos', 'Skills and tech stack', 'Awards and leadership', 'How to contact him'],
    },
  },
];

// Specific entries first, so they win ties against the broad ones
const SPECIFIC = [
  ...projectEntries.filter((e) => e.hidden),
  ...workEntries.filter((e) => e.id.startsWith('job-')),
];
const GENERAL = [
  ...aboutEntries,
  ...workEntries.filter((e) => !e.id.startsWith('job-')),
  ...projectEntries.filter((e) => !e.hidden),
  ...skillEntries,
  ...awardEntries,
  ...contactEntries,
];

export const ENTRIES = [...SPECIFIC, ...GENERAL, ...smallTalkEntries];

export const getEntry = (id) => ENTRIES.find((entry) => entry.id === id);

/** Entries shown as buttons for a category */
export const entriesFor = (categoryId) =>
  ENTRIES.filter((entry) => entry.category === categoryId && !entry.hidden);

/** Buttons offered when the chat opens */
export const STARTERS = ['who', 'current', 'projects-all', 'stack', 'contact'].map(getEntry);

// ─── Matching typed questions ─────────────────────────────────────────────────

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normalise = (text) => ` ${text.toLowerCase().replace(/[^a-z0-9.+#&/\s-]/g, ' ')} `;

const containsPhrase = (haystack, phrase) =>
  new RegExp(`(^|[^a-z0-9])${escapeRegExp(phrase)}(?![a-z0-9])`).test(haystack);

/** Skill name → where it comes from, for "does he know X?" questions */
const SKILL_INDEX = (() => {
  const index = new Map();
  const add = (name, source) => {
    name.replace(/\(.*?\)/g, '').split(/[&/,]/).map((part) => part.trim()).filter((part) => part.length > 1).forEach((part) => {
      const key = part.toLowerCase();
      if (!index.has(key)) index.set(key, { label: part, ...source });
      const withoutJs = key.replace(/\.js$/, '');
      if (withoutJs !== key && !index.has(withoutJs)) index.set(withoutJs, { label: part, ...source });
    });
  };
  TECH_CATEGORIES.forEach((category) => {
    if (category.subcategories) {
      category.subcategories.forEach((sub) => sub.items.forEach((item) => add(item, { group: sub.label })));
    } else {
      category.items.forEach((item) => add(item, { group: category.title }));
    }
  });
  EXPERIENCE.forEach((job) => job.tech.forEach((item) => add(item, { company: job.company })));
  return index;
})();

/** Phrasing that asks about a specific skill ("does he know Docker?") */
const SKILL_QUESTION = /(^|[^a-z])(know|knows|use|uses|using|used|familiar|experience|worked with|work with|proficient|skilled|comfortable|have|has)([^a-z]|$)/;

const matchSkill = (input) => {
  const hits = [...SKILL_INDEX.keys()].filter((name) => containsPhrase(input, name));
  if (!hits.length) return null;
  // Prefer the longest, most specific name
  const name = hits.sort((a, b) => b.length - a.length)[0];
  const skill = SKILL_INDEX.get(name);
  const usedIn = ALL_PROJECTS
    .filter((p) => p.tech.some((t) => t.toLowerCase().includes(name)))
    .map((p) => shortTitle(p.title));

  const intro = skill.company
    ? `Yes, ${FIRST_NAME} works with ${skill.label} in his role at ${skill.company}.`
    : `Yes, ${skill.label} is part of ${FIRST_NAME}'s ${skill.group} skills.`;

  return {
    text: usedIn.length ? [intro, "He's also used it in these projects:"] : [intro],
    list: usedIn.length ? usedIn.slice(0, 4) : undefined,
  };
};

const FALLBACK = {
  text: [
    `Hmm, I'm not sure I can help with that one. I mainly know about ${FIRST_NAME}'s work, projects, skills and awards.`,
    'Try one of the topics below, or email him directly for anything else.',
  ],
  links: [{ label: `Email ${FIRST_NAME}`, href: `mailto:${PERSONAL.email}` }],
};

/**
 * Finds the best answer for typed text.
 * @returns {{ answer: object, category: string|null }}
 */
export const resolveText = (text) => {
  const input = normalise(text);
  let best = null;
  let bestScore = 0;

  ENTRIES.forEach((entry) => {
    const score = entry.keywords.reduce(
      (total, keyword) => (containsPhrase(input, keyword) ? total + (keyword.includes(' ') ? 3 : 2) : total),
      0,
    );
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  });

  const skill = matchSkill(input);
  if (skill && SKILL_QUESTION.test(input)) return { answer: skill, category: 'skills' };

  if (best) return { answer: best.answer, category: best.category };
  if (skill) return { answer: skill, category: 'skills' };

  return { answer: FALLBACK, category: null };
};

/** Answer for a tapped question */
export const resolveEntry = (entry) => ({ answer: entry.answer, category: entry.category });
