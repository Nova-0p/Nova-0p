// Everything the artwork says lives here. Change the words, run `npm run build`,
// and the SVG files in assets/ are redrawn. The README itself is plain Markdown.

export const profile = {
  handle: 'NOVA-0P',
  name: 'Aditya Singh',
  role: 'AI & FULL-STACK ENGINEER',
  place: 'GURGAON, IN',
  coords: '28.46°N 77.03°E',
  // The masthead checks three sentences the way ResearchPilot checks a draft:
  // a sentence with nothing behind it is struck out, the rest keep a source number.
  // The numbers match the "Sources" list at the end of the README.
  claims: [
    { text: 'A passionate developer who loves technology.', verdict: 'removed' },
    { text: 'Builds research agents that delete the sentences they cannot cite.', verdict: 'supported', source: 1 },
    { text: 'Builds realtime apps where the server has the final say.', verdict: 'supported', source: 2 },
  ],
}

export const sections = [
  { id: 'now', no: '01', title: 'Now building', note: 'WHAT HAS MY ATTENTION' },
  { id: 'work', no: '02', title: 'Selected work', note: 'TWO PROJECTS, BOTH LIVE' },
  { id: 'toolkit', no: '03', title: 'Toolkit', note: 'ONLY WHAT IS IN THE CODE' },
  { id: 'activity', no: '04', title: 'Activity', note: 'COMMITS, NOT VANITY' },
  { id: 'contact', no: '05', title: 'Contact', note: 'SAY HELLO' },
  { id: 'sources', no: '06', title: 'Sources', note: 'EVERY NUMBER ABOVE' },
]

// Figures come from docs/EVALUATION.md in the rag-chatbot repository
// (12 fixed topics, judge model from a different family than the writer).
export const researchPilot = {
  fig: 'FIG. 01',
  kind: 'MULTI-AGENT RESEARCH ASSISTANT',
  kindShort: 'MULTI-AGENT RESEARCH',
  name: 'ResearchPilot',
  line: 'Research you can check, sentence by sentence.',
  metrics: [
    { label: 'HALLUCINATION RATE', from: '0.17', to: '0.12' },
    { label: 'UNCITED SENTENCES / REPORT', from: '1.42', to: '0.00' },
    { label: 'GROUNDED SENTENCES', from: '0.83', to: '0.88' },
  ],
  metricsNote: 'WITHOUT / WITH VERIFICATION · 12 TOPICS',
}

export const gedi = {
  fig: 'FIG. 02',
  kind: 'LOCATION-BASED SOCIAL APP',
  kindShort: 'LOCATION-BASED SOCIAL',
  name: 'Gedi',
  line: 'Nobody to go with? Go anyway.',
  // Plan names are the ones the project's own seed script creates.
  pins: ['SATURDAY NIGHT BOWLING', '5K LOOP + COLD COFFEE', 'CATAN & CHAI', 'RAMEN RUN'],
  // Each line is a fact from the repository's README or source.
  spec: [
    ['RADIUS', '1 TO 50 KM'],
    ['SEARCH', '$GEONEAR ON A 2DSPHERE INDEX'],
    ['SEATS', 'TAKEN IN ONE ATOMIC UPDATE'],
    ['CHAT', 'SOCKET.IO, ONE ROOM PER PLAN'],
    ['CITY', '~1,900 BUILDINGS, ONE MESH'],
  ],
}

// The two repositories the activity strip counts commits in.
export const activityRepos = [
  { repo: 'Nova-0p/rag-chatbot', label: 'RESEARCHPILOT' },
  { repo: 'Nova-0p/gedi', label: 'GEDI' },
]

// Only tools that appear in the repositories. `icon` is a Simple Icons name;
// leave it out and the entry gets a plain marker instead.
export const toolkit = [
  { group: 'LANGUAGES', items: [['Python', 'Python'], ['JavaScript', 'Javascript'], ['C++', 'Cplusplus']] },
  {
    group: 'AI / GENAI',
    items: [['LangGraph', 'Langgraph'], ['LangChain', 'Langchain'], ['LangSmith'], ['Chroma'], ['TensorFlow', 'Tensorflow'], ['scikit-learn', 'Scikitlearn']],
  },
  { group: 'BACKEND', items: [['FastAPI', 'Fastapi'], ['Node.js', 'Nodedotjs'], ['Express', 'Express'], ['Socket.IO', 'Socketdotio']] },
  { group: 'FRONTEND', items: [['React', 'React'], ['Vite', 'Vite'], ['Three.js', 'Threedotjs'], ['GSAP', 'Greensock'], ['MapLibre', 'Maplibre']] },
  { group: 'DATA / INFRA', items: [['MongoDB', 'Mongodb'], ['SQLite', 'Sqlite'], ['Docker', 'Docker'], ['Render', 'Render']] },
  { group: 'TOOLS', items: [['Git', 'Git'], ['pytest', 'Pytest'], ['Vitest', 'Vitest'], ['Ruff', 'Ruff'], ['uv', 'Uv'], ['Postman', 'Postman']] },
]
