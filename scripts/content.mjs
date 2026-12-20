// Every word on the profile lives here. Edit, then run `npm run build`.

export const me = {
  handle: 'nova-0p',
  host: 'gurgaon',
  name: ['ADITYA', 'SINGH'],
  place: '28.46N 77.03E',
  // The command typed in the hero, and what it prints.
  command: 'whoami',
  answer: 'software engineer. ai/ml. i build products that show their work.',
}

// The small status box in the hero. The three figures are ResearchPilot's own
// evaluation results (docs/EVALUATION.md in the rag-chatbot repository, 12 topics).
export const status = {
  title: 'sys.status',
  up: ['researchpilot', 'gedi'],
  evalTitle: 'eval / 12 topics',
  meters: [
    { label: 'grounded', value: 0.88 },
    { label: 'cited urls ok', value: 1.0 },
    { label: 'uncited', value: 0.0 },
  ],
}

// What scrolls past under the hero.
export const ticker = ['NO CITATION, NO CLAIM', 'NOBODY TO GO WITH? GO ANYWAY', '"I DON\'T KNOW" IS A VALID ANSWER', 'SOFTWARE THAT SHOWS ITS WORK']

// `line` has to fit one row of the listing: 47 characters at most.
// `cell` is the small box at the end of a row: its own label and link.
export const projects = [
  {
    id: 'researchpilot',
    name: 'RESEARCHPILOT',
    state: 'LIVE',
    line: "writes a cited report, cuts what it can't back.",
    stack: 'langgraph fastapi langsmith',
    href: 'https://github.com/Nova-0p/rag-chatbot',
    cell: { label: 'live demo', short: 'live', href: 'https://researchpilot-l60m.onrender.com' },
  },
  {
    id: 'rag',
    name: 'RAG CHAT',
    state: 'EVALUATED',
    line: 'dense + bm25 retrieval. says "i don\'t know".',
    stack: 'chroma fastembed bm25',
    href: 'https://github.com/Nova-0p/rag-chatbot/tree/main/app/chat',
    cell: { label: 'eval report', short: 'evals', href: 'https://github.com/Nova-0p/rag-chatbot/blob/main/docs/EVALUATION.md' },
  },
  {
    id: 'gedi',
    name: 'GEDI',
    state: 'LIVE',
    line: 'nobody to go with? find a plan nearby, show up.',
    stack: 'react express mongodb socket.io',
    href: 'https://github.com/Nova-0p/gedi',
    cell: { label: 'live demo', short: 'live', href: 'https://gedi-lzop.onrender.com' },
  },
]

// Only tools that are in the repositories.
export const stack = [
  { group: 'ai/ml', items: ['langgraph', 'langchain', 'gemini api', 'tensorflow'] },
  { group: 'backend', items: ['python', 'fastapi', 'node.js', 'express'] },
  { group: 'frontend', items: ['javascript', 'react', 'three.js', 'socket.io'] },
  { group: 'data/ops', items: ['mongodb', 'sqlite', 'docker', 'git'] },
]

export const links = [
  { id: 'linkedin', label: 'linkedin', href: 'https://www.linkedin.com/in/aditya-singh-rajawat69' },
  { id: 'x', label: 'x', href: 'https://x.com/NOVA__2004' },
  { id: 'repos', label: 'all repos', href: 'https://github.com/Nova-0p?tab=repositories' },
]
