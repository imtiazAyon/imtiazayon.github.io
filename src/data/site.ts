// All the text of the site that changes over time. The page itself is src/pages/index.astro.
export const links = {
  email: 'imtiaz.ayon96@gmail.com',
  github: 'https://github.com/imtiazAyon',
  linkedin: 'https://www.linkedin.com/in/mohammad-rakib-imtiaz-277944216',
  paper: 'https://thescipub.com/abstract/jcssp.2022.78.89',
};

// Every skill that a job or project can show, with the kind that gives its tag a colour.
const skills = {
  Python: 'language', SQL: 'language', 'PL/SQL': 'language', JavaScript: 'language', HTML: 'language', CSS: 'language',
  'Grammatical Framework': 'language',
  'Oracle APEX': 'framework', Django: 'framework', Sanic: 'framework', htmx: 'framework',
  'Oracle Database': 'database', PostgreSQL: 'database', ChromaDB: 'database',
  PyTorch: 'data', TensorFlow: 'data', Keras: 'data', 'Hugging Face': 'data', LangChain: 'data', 'scikit-learn': 'data',
  pandas: 'data', NumPy: 'data', 'Apache Spark': 'data', Claude: 'data',
  Git: 'tool', GitHub: 'tool', Bitbucket: 'tool', Docker: 'tool',
} as const;
export type Skill = keyof typeof skills;
export const kind = (skill: Skill) => skills[skill];

interface Job { role: string; company: string; dates: string; picture: { scene: string; label: string }; points: string[]; skills: Skill[] }

export const jobs: Job[] = [
  {
    role: 'Software Engineer',
    company: 'Confidence Software Limited',
    dates: 'May 2026 – Present',
    picture: { scene: 'pages', label: 'Two hundred small application pages in a grid' },
    points: [
      'Built a steel manufacturer’s first ERP with one senior developer, in about 200 pages of Oracle APEX, SQL and PL/SQL.',
      'Built the BOQ, COGS, procurement, factory and billing modules independently, and assisted with quotations and work orders.',
      'Added bulk Excel uploads, dashboards, charts and printable PDF reports with JavaScript and AJAX.',
    ],
    skills: ['Oracle APEX', 'Oracle Database', 'SQL', 'PL/SQL', 'JavaScript'],
  },
  {
    role: 'Software Developer',
    company: 'Monico Technologies Ltd.',
    dates: 'Dec 2021 – Jul 2023',
    picture: { scene: 'map', label: 'A city map with moving vehicles' },
    points: [
      'Developed REST APIs in Django and Sanic for Finder, a GPS tracking service with over 15,000 clients, and Shodai, an e-commerce platform.',
      'Built Finder’s admin and authentication backend, location data processing and automated PDF reports.',
      'Managed the Finder server for about a year and migrated its database several times.',
    ],
    skills: ['Python', 'Django', 'Sanic', 'PostgreSQL', 'Git', 'Bitbucket'],
  },
];

export const repo = (name: string) => `${links.github}/${name}`;

export const projectSkills = {
  assistant: ['Python', 'Django', 'PostgreSQL', 'SQL', 'htmx', 'Claude', 'Docker'],
  school: ['Oracle APEX', 'PL/SQL', 'SQL', 'JavaScript', 'HTML', 'CSS', 'Docker', 'Git', 'GitHub'],
  grammar: ['Grammatical Framework', 'Python'],
} satisfies Record<string, Skill[]>;

// picture: the name of an icon in src/art/icons.ts.
export const smallProjects = [
  { name: 'DistilBERT fine-tuning', text: 'Compares three fine-tuning methods, with LoRA written from scratch.', skills: ['Python', 'PyTorch', 'Hugging Face'], url: repo('bert-finetuning-strategies'), picture: 'sliders' },
  { name: 'Biomedical question answering', text: 'Answers yes/no medical questions by first retrieving the relevant paper.', skills: ['Python', 'LangChain', 'ChromaDB', 'Hugging Face', 'pandas'], url: repo('biomedical-rag'), picture: 'drawer' },
  { name: 'Melanoma detection', text: 'Compares seven CNN models on skin images.', skills: ['Python', 'TensorFlow', 'Keras', 'scikit-learn', 'pandas'], url: repo('melanoma-cnn-benchmark'), picture: 'lens' },
  { name: 'MiniGrad', text: 'A small automatic differentiation engine, checked against PyTorch.', skills: ['Python', 'NumPy', 'PyTorch', 'scikit-learn'], url: repo('minigrad-autograd-engine'), picture: 'graph' },
  { name: 'Statistical translation', text: 'Translates Swedish to English with IBM alignment models and beam search.', skills: ['Python'], url: repo('smt-pipeline'), picture: 'bubbles' },
  { name: 'SSH log analysis', text: 'Finds the most attacked accounts and most active addresses in login logs.', skills: ['Python', 'Apache Spark'], url: repo('spark-ssh-log-analysis'), picture: 'lock' },
] as const;
