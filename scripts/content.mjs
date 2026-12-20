// Every word on the profile lives here. Edit, then run `npm run build`.

export const me = {
  handle: 'NOVA-0P',
  name: 'Aditya Singh',
  role: 'AI/ML + FULL-STACK ENGINEER',
  place: 'GURGAON, IN — 28.46°N 77.03°E',
  tagline: 'Software that shows its work.',
  // `hi: true` sets a phrase in the accent colour.
  intro: [
    { text: 'Software engineer working in AI/ML.', dim: true },
    { text: 'I trust a language model about' },
    { text: 'as far as I can cite it,', hi: true },
    { text: 'so I build the checks first and the product around them.' },
  ],
}

// `cell` is the small square at the end of a row: its own label and link.
export const projects = [
  {
    id: 'researchpilot',
    name: 'ResearchPilot',
    line: 'Writes a cited report, then deletes every sentence it can’t back.',
    stack: 'LANGGRAPH · FASTAPI · LANGSMITH',
    href: 'https://github.com/Nova-0p/rag-chatbot',
    cell: { label: 'LIVE', href: 'https://researchpilot-l60m.onrender.com' },
  },
  {
    id: 'rag',
    name: 'RAG Chat',
    line: 'The engine under it. Dense + BM25 retrieval, and an honest “I don’t know”.',
    stack: 'CHROMA · FASTEMBED · BM25',
    href: 'https://github.com/Nova-0p/rag-chatbot/tree/main/app/chat',
    cell: { label: 'EVALS', href: 'https://github.com/Nova-0p/rag-chatbot/blob/main/docs/EVALUATION.md' },
  },
  {
    id: 'gedi',
    name: 'Gedi',
    line: 'Nobody to go with? Find a small plan nearby, join, chat, show up.',
    stack: 'REACT · EXPRESS · MONGODB · SOCKET.IO',
    href: 'https://github.com/Nova-0p/gedi',
    cell: { label: 'LIVE', href: 'https://gedi-lzop.onrender.com' },
  },
]

// [name, Simple Icons id]. Only tools that are in the repositories.
export const stack = [
  { group: 'AI / ML', items: [['LangGraph', 'Langgraph'], ['LangChain', 'Langchain'], ['Gemini API', 'Googlegemini'], ['TensorFlow', 'Tensorflow']] },
  { group: 'BACKEND', items: [['Python', 'Python'], ['FastAPI', 'Fastapi'], ['Node.js', 'Nodedotjs'], ['Express', 'Express']] },
  { group: 'FRONTEND', items: [['JavaScript', 'Javascript'], ['React', 'React'], ['Three.js', 'Threedotjs'], ['Socket.IO', 'Socketdotio']] },
  { group: 'DATA / OPS', items: [['MongoDB', 'Mongodb'], ['SQLite', 'Sqlite'], ['Docker', 'Docker'], ['Git', 'Git']] },
]

export const links = [
  { id: 'linkedin', label: 'LINKEDIN', href: 'https://www.linkedin.com/in/aditya-singh-rajawat69' },
  { id: 'x', label: 'X / TWITTER', href: 'https://x.com/NOVA__2004' },
  { id: 'repos', label: 'ALL REPOSITORIES', href: 'https://github.com/Nova-0p?tab=repositories' },
]
