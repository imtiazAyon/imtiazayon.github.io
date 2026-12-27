// All the text of the site that changes over time. The page itself is src/pages/index.astro.
export const links = {
  email: 'imtiaz.ayon96@gmail.com',
  github: 'https://github.com/imtiazAyon',
  linkedin: 'https://www.linkedin.com/in/mohammad-rakib-imtiaz-277944216',
  paper: 'https://thescipub.com/abstract/jcssp.2022.78.89',
};

// The modules of the ERP in the order a job goes through them. own: built independently; otherwise assisted.
// The pictures of the stations are in src/scenes/factory.ts, in the same order.
export const modules = [
  { name: 'Quotation', own: false, about: 'Prices the job for the customer.' },
  { name: 'BOQ', own: true, about: 'Bill of quantities. Lists every material and how much of it is needed.' },
  { name: 'COGS', own: true, about: 'Cost of goods sold. Works out what the job will cost.' },
  { name: 'Work order', own: false, about: 'Turns an accepted quotation into a job.' },
  { name: 'Procurement', own: true, about: 'Requests and orders the materials.' },
  { name: 'Factory', own: true, about: 'Records daily production and overtime.' },
  { name: 'Billing', own: true, about: 'Bills the work order from its deliveries.' },
];

export const jobs = [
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
  },
];

const repo = (name: string) => `${links.github}/${name}`;

// picture: the name of an icon in src/art/icons.ts.
export const smallProjects = [
  { name: 'DistilBERT fine-tuning', text: 'Compares three fine-tuning methods, with LoRA written from scratch.', tools: 'PyTorch, Hugging Face', url: repo('bert-finetuning-strategies'), picture: 'sliders' },
  { name: 'Biomedical question answering', text: 'Answers yes/no medical questions by first retrieving the relevant paper.', tools: 'LangChain, ChromaDB', url: repo('biomedical-rag'), picture: 'drawer' },
  { name: 'Melanoma detection', text: 'Compares seven CNN models on skin images.', tools: 'TensorFlow, Keras', url: repo('melanoma-cnn-benchmark'), picture: 'lens' },
  { name: 'MiniGrad', text: 'A small automatic differentiation engine, checked against PyTorch.', tools: 'NumPy', url: repo('minigrad-autograd-engine'), picture: 'graph' },
  { name: 'Statistical translation', text: 'Translates Swedish to English with IBM alignment models and beam search.', tools: 'Python', url: repo('smt-pipeline'), picture: 'bubbles' },
  { name: 'SSH log analysis', text: 'Finds the most attacked accounts and most active addresses in login logs.', tools: 'Apache Spark', url: repo('spark-ssh-log-analysis'), picture: 'lock' },
] as const;

export const skills: [string, string[]][] = [
  ['Programming', ['Python', 'SQL', 'PL/SQL', 'JavaScript', 'HTML', 'CSS']],
  ['Frameworks', ['Oracle APEX', 'Django', 'Sanic']],
  ['Databases', ['Oracle Database', 'PostgreSQL']],
  ['Machine learning', ['PyTorch', 'TensorFlow', 'Hugging Face', 'LangChain', 'scikit-learn', 'pandas', 'NumPy']],
  ['Tools', ['Git', 'GitHub', 'Bitbucket', 'Docker']],
];
