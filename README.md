<!--
  The pictures on this page are drawn by a script, not by hand and not by a widget.
  To change them: edit scripts/content.mjs, then run `npm install` and `npm run build`.
  Each picture has three files: -light and -dark for desktop, and -s for phones.
-->

<picture>
  <source media="(max-width: 1011px)" srcset="./assets/hero-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg">
  <img src="./assets/hero-light.svg" width="100%" alt="Aditya Singh. AI and full-stack engineer, Gurgaon. A proof of three claims. One: a passionate developer who loves technology — no source, removed. Two: builds research agents that delete the sentences they cannot cite — supported, source 1. Three: builds realtime apps where the server has the final say — supported, source 2.">
</picture>

I'm Aditya, an engineer in Gurgaon. I build AI systems and the product around them, and the part I care about most is the unglamorous one: whether the output can be checked.

The masthead is that idea turned on myself. My research agent deletes any sentence its sources don't back,<sup><a href="https://github.com/Nova-0p/rag-chatbot/blob/main/app/research/verify.py">1</a></sup> so this page plays by the same rule: a claim carries a number, and the number opens the file behind it.

<h3>
<picture>
  <source media="(max-width: 1011px)" srcset="./assets/section-now-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/section-now-dark.svg">
  <img src="./assets/section-now-light.svg" width="100%" alt="01 — Now building">
</picture>
</h3>

**Verification as a step in the pipeline, not a hope.** Every sentence in a draft is checked against the passage it cites: a cheap embedding and number check first, a model as judge only for the sentences that check is unsure about, one rewrite, then deletion.<sup><a href="https://github.com/Nova-0p/rag-chatbot/blob/main/app/research/verify.py">1</a></sup> I measure it against a baseline with verification switched off, using a judge from a different model family than the writer.<sup><a href="https://github.com/Nova-0p/rag-chatbot/blob/main/docs/EVALUATION.md">3</a></sup>

**Agents that stop and wait.** The research graph pauses for a person twice, once to approve the outline and once to take a change request, and then reruns only the sections that request touches.<sup><a href="https://github.com/Nova-0p/rag-chatbot/blob/main/app/research/graph.py">4</a></sup>

**Sources that disagree.** A conflict check that scores each side on authority, recency, closeness to the data and corroboration, in plain code instead of one more model call.<sup><a href="https://github.com/Nova-0p/rag-chatbot/blob/main/app/research/conflict_trust.py">5</a></sup>

**Realtime where the server has the last word.** In Gedi, taking the last seat on a plan is a single conditional database update, so two people asking at the same moment cannot both get it.<sup><a href="https://github.com/Nova-0p/gedi/blob/main/backend/src/modules/events/participation.service.js">2</a></sup>

<h3>
<picture>
  <source media="(max-width: 1011px)" srcset="./assets/section-work-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/section-work-dark.svg">
  <img src="./assets/section-work-light.svg" width="100%" alt="02 — Selected work">
</picture>
</h3>

<a href="https://researchpilot-l60m.onrender.com">
<picture>
  <source media="(max-width: 1011px)" srcset="./assets/fig-researchpilot-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/fig-researchpilot-dark.svg">
  <img src="./assets/fig-researchpilot-light.svg" width="100%" alt="Figure 1: ResearchPilot. Research you can check, sentence by sentence. The research graph: guard, plan, you approve the outline, one worker per section running search, read, write and verify in parallel, then synthesize, assemble and report. When you ask for a change, only the affected sections run again. Without and with verification over 12 topics: hallucination rate 0.17 to 0.12, uncited sentences per report 1.42 to 0.00, grounded sentences 0.83 to 0.88.">
</picture>
</a>

**ResearchPilot** is a multi-agent research assistant. It plans an outline, waits for you to approve it, reads the web, writes a cited report, and removes every sentence its sources do not support. Then you can ask for changes, find where sources conflict, and chat with the result.

`LangGraph` `LangChain` `FastAPI` `Chroma` `fastembed` `LangSmith`

[Repository](https://github.com/Nova-0p/rag-chatbot) · [Live demo](https://researchpilot-l60m.onrender.com) · [A finished report](https://researchpilot-l60m.onrender.com/examples/0121f27588ad)

<br>

<a href="https://gedi-lzop.onrender.com">
<picture>
  <source media="(max-width: 1011px)" srcset="./assets/fig-gedi-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/fig-gedi-dark.svg">
  <img src="./assets/fig-gedi-light.svg" width="100%" alt="Figure 2: Gedi. Nobody to go with? Go anyway. A city seen from above with a radius ring around you; plans inside the ring light up. Radius 1 to 50 km. Search: $geoNear on a 2dsphere index. Seats taken in one atomic update. Chat: Socket.IO, one room per plan. City: about 1,900 buildings in one mesh.">
</picture>
</a>

**Gedi** is a location-based social app for small plans. Pick a radius, find something nearby, ask to join, chat inside the app, show up, and rate each other afterwards. The landing page is a 3D city you drive with the scrollbar.<sup><a href="https://github.com/Nova-0p/gedi/blob/main/src/three/City.jsx">6</a></sup>

`React` `Three.js` `Express` `MongoDB` `Socket.IO` `MapLibre`

[Repository](https://github.com/Nova-0p/gedi) · [Live demo](https://gedi-lzop.onrender.com)

<sub>Both demos run on a free plan and sleep when idle, so the first load can take up to a minute.</sub>

<h3>
<picture>
  <source media="(max-width: 1011px)" srcset="./assets/section-toolkit-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/section-toolkit-dark.svg">
  <img src="./assets/section-toolkit-light.svg" width="100%" alt="03 — Toolkit">
</picture>
</h3>

<picture>
  <source media="(max-width: 1011px)" srcset="./assets/toolkit-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/toolkit-dark.svg">
  <img src="./assets/toolkit-light.svg" width="100%" alt="Languages: Python, JavaScript, C++. AI and GenAI: LangGraph, LangChain, LangSmith, Chroma, TensorFlow, scikit-learn. Backend: FastAPI, Node.js, Express, Socket.IO. Frontend: React, Vite, Three.js, GSAP, MapLibre. Data and infrastructure: MongoDB, SQLite, Docker, Render. Tools: Git, pytest, Vitest, Ruff, uv, Postman.">
</picture>

<h3>
<picture>
  <source media="(max-width: 1011px)" srcset="./assets/section-activity-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/section-activity-dark.svg">
  <img src="./assets/section-activity-light.svg" width="100%" alt="04 — Activity">
</picture>
</h3>

<picture>
  <source media="(max-width: 1011px)" srcset="./assets/ledger-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/ledger-dark.svg">
  <img src="./assets/ledger-light.svg" width="100%" alt="Commits per day in ResearchPilot and Gedi. One square is one commit.">
</picture>

<sub>One square is one commit. The strip is drawn from the commit log of the two projects above by a script in this repository, so there is no stats widget here to break.</sub>

<h3>
<picture>
  <source media="(max-width: 1011px)" srcset="./assets/section-contact-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/section-contact-dark.svg">
  <img src="./assets/section-contact-light.svg" width="100%" alt="05 — Contact">
</picture>
</h3>

[LinkedIn](https://www.linkedin.com/in/aditya-singh-rajawat69) · [X](https://x.com/NOVA__2004) · Gurgaon, India

B.Tech in AI & ML, MUJ · previously Chairperson, IEEE Student Branch MUJ

<h3>
<picture>
  <source media="(max-width: 1011px)" srcset="./assets/section-sources-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/section-sources-dark.svg">
  <img src="./assets/section-sources-light.svg" width="100%" alt="06 — Sources">
</picture>
</h3>

1. [`rag-chatbot/app/research/verify.py`](https://github.com/Nova-0p/rag-chatbot/blob/main/app/research/verify.py) — the two-stage claim check
2. [`gedi/backend/src/modules/events/participation.service.js`](https://github.com/Nova-0p/gedi/blob/main/backend/src/modules/events/participation.service.js) — the last-seat rule
3. [`rag-chatbot/docs/EVALUATION.md`](https://github.com/Nova-0p/rag-chatbot/blob/main/docs/EVALUATION.md) — how the figures were measured
4. [`rag-chatbot/app/research/graph.py`](https://github.com/Nova-0p/rag-chatbot/blob/main/app/research/graph.py) — the graph and its two pauses
5. [`rag-chatbot/app/research/conflict_trust.py`](https://github.com/Nova-0p/rag-chatbot/blob/main/app/research/conflict_trust.py) — scoring sources without a model
6. [`gedi/src/three/City.jsx`](https://github.com/Nova-0p/gedi/blob/main/src/three/City.jsx) — the city, drawn as one instanced mesh

<picture>
  <source media="(max-width: 1011px)" srcset="./assets/colophon-s.svg">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/colophon-dark.svg">
  <img src="./assets/colophon-light.svg" width="100%" alt="End of proof. Set in Archivo, Instrument Serif and JetBrains Mono.">
</picture>
