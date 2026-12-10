// All site copy lives here. Edit this file to change what the portfolio says.

export const profile = {
  name: "Aryaman",
  role: "AI / ML Engineer",
  intro:
    "I build models that see, read and reason, then ship them as products people can actually use: deepfake detection, grounded RAG, local AI agents and real-time sign language.",
  email: "aryamandobhal11@gmail.com",
  linkedin: "https://www.linkedin.com/in/aryaman-dobhal-a8961a322",
  linkedinLabel: "in/aryaman-dobhal",
  github: "https://github.com/aryaman-dobhal1",
  githubLabel: "aryaman-dobhal1",
  resume: "/resume.pdf",
  location: "India · IST (UTC+5:30)",
};

export type ShapeKey = "core" | "scan" | "north" | "luna" | "hand";
export type PreviewKey = "deepscan" | "northstar" | "luna" | "signlearn";

export type Case = {
  id: PreviewKey;
  name: string;
  shape: ShapeKey;
  period: string;
  kind: string;
  repo: string;
  demo?: string;
  accent: string;
  stats: [string, string][];
  active?: boolean;
  one: string;
  problem: string;
  key: string[];
  built: string[];
  detail: string;
  arch: [string, string][][];
  stack: string[];
};

const GH = "https://github.com/aryaman-dobhal1/";
export const repoUrl = (repo: string) => GH + repo;

export const cases: Case[] = [
  {
    id: "deepscan",
    name: "DeepScan",
    shape: "scan",
    period: "Jan – May 2026",
    kind: "Computer vision · AI-image detection",
    repo: "DeepScan",
    demo: "https://deep-scan-ten.vercel.app",
    accent: "#ff4d6d",
    stats: [["16 MB", "4-bit model, runs in the browser"], ["16", "occlusion passes per photo"], ["6", "stress-test versions"]],
    one: "Checks photos, video and live webcam for AI-generated faces, entirely in the browser, and shows which parts of the picture decided the answer.",
    problem:
      "A bare “fake or real” score is hard to trust, and uploading a private photo to a server to get one is worse. DeepScan runs the detector on your own device and shows its working.",
    key: [
      "Vision Transformer running on WebGPU or WebAssembly, no server",
      "Occlusion maps, a 5×5 evidence grid and a frequency fingerprint",
      "Face finder, stress test, video film strip and live webcam",
    ],
    built: [
      "A CommunityForensics ViT-S detector (CVPR 2025, trained on 4,803 generators) runs in a Web Worker through Transformers.js and ONNX Runtime, quantised to 4-bit (about 16 MB), on WebGPU with a multi-threaded WebAssembly fallback.",
      "Explanations come from occlusion sensitivity: 16 blurred passes over a 5×5 grid measure how far the score moves when each area is hidden. A three.js shader develops the print as a darkroom photo and draws the evidence as contour lines.",
      "Beyond one photo: a MediaPipe face finder scores every face in a wide shot, a stress test re-scores the image after social-media compression and resizing, videos are read as a 12-frame film strip, and a live webcam mode scores about twice a second.",
      "A case log, side-by-side comparison, shareable report cards, batch triage, a quiz and an installable offline app, all kept in the browser. Nothing is uploaded.",
    ],
    detail:
      "Grad-CAM needs gradients, which an ONNX model in the browser doesn’t expose. Occlusion is model-agnostic and honest: it measures what actually happens to the score when a region is hidden, so the scanning animation is the real computation, not decoration.",
    arch: [
      [["React + Vite", "Examine · Live cam · Case log · Quiz"]],
      [["Web Worker", "Transformers.js · ONNX Runtime · WebGPU → WASM"]],
      [
        ["Detector", "ViT-S/16 @ 384 · occlusion maps · FFT"],
        ["three.js", "print shader · evidence terrain"],
        ["MediaPipe", "face finder, on request"],
      ],
    ],
    stack: ["React", "Vite", "Transformers.js", "ONNX Runtime", "WebGPU", "three.js", "GSAP", "MediaPipe"],
  },
  {
    id: "northstar",
    name: "Northstar",
    shape: "north",
    period: "2026",
    kind: "LLM · retrieval-augmented generation",
    repo: "northstar",
    demo: "https://northstar-brown-delta.vercel.app",
    accent: "#ffb547",
    stats: [["pgvector", "similarity search"], ["p.4", "page-level citations"], ["2", "document formats"]],
    one: "A knowledge assistant that answers only from your documents, and shows the page each answer came from.",
    problem:
      "Teams want to question their own documents without the model filling gaps from memory. Every answer has to trace back to a source, or be refused.",
    key: [
      "Answers only from connected PDF and DOCX files",
      "pgvector search with document, version and page on every answer",
      "Resumable, checkpointed background ingestion",
    ],
    built: [
      "Connect knowledge sources, upload PDF and DOCX files with versioning, and ask questions answered only from those documents and stored user memory.",
      "Background ingestion is checkpointed per unit, so an interrupted job resumes where it stopped. Concurrent operations on the same document are rejected to keep state consistent.",
      "Vector similarity search over document chunks in PostgreSQL with pgvector. Files live in private Supabase storage, with only references in the database.",
      "A light and dark interface with conversation history, and source metadata attached to every answer.",
    ],
    detail:
      "The grounding prompt refuses when the context does not hold the answer, treats retrieved text as data rather than instructions, keeps names, dates and numbers exact, and reports disagreements between sources instead of inventing a resolution.",
    arch: [
      [["React + Vite", "chat · sources · uploads"]],
      [["FastAPI", "ingest · retrieve · answer"]],
      [
        ["PostgreSQL + pgvector", "chunks · embeddings"],
        ["Supabase storage", "private files"],
        ["Groq LLM", "grounded answers"],
      ],
    ],
    stack: ["React", "Vite", "FastAPI", "PostgreSQL", "pgvector", "Supabase", "Groq", "Docker", "OCR"],
  },
  {
    id: "luna",
    name: "Luna",
    shape: "luna",
    period: "May 2026 – present",
    kind: "AI agent · local LLM",
    repo: "Luna---AI-Desktop-Agent",
    accent: "#ff4fd8",
    stats: [["Local", "LLMs via Ollama"], ["Plugin", "skills, no core edits"], ["SQLite", "memory across sessions"]],
    active: true,
    one: "A local AI desktop assistant that runs system tasks from plain-English commands.",
    problem:
      "Cloud assistants can’t touch your files or apps, and they send everything off the device. Luna runs entirely on the machine.",
    key: [
      "Opens apps, manages files, reads the clipboard, watches the system",
      "Drop-in plugin skills, no core rewrites",
      "Local LLMs with memory that persists across sessions",
    ],
    built: [
      "Executes system-level tasks from natural language: launching apps, file and folder management, web search, clipboard intelligence and system monitoring.",
      "A plugin architecture: any Python file in the skills folder that exposes a name and a handler is loaded at start-up, so new features never touch the core.",
      "Persistent memory in SQLite. Facts are extracted from conversations in the background and fed back into the system prompt.",
      "Local LLMs through Ollama for conversational reasoning, with LLaVA for screen-aware assistance. Replies stream token by token into a neon synthwave interface.",
    ],
    detail:
      "Luna checks for the Ollama server on launch and starts it itself if it isn’t running, so the assistant opens ready to use.",
    arch: [
      [["Synthwave UI", "Tkinter · streaming chat"]],
      [["Command router", "skills · system actions"]],
      [
        ["Ollama", "Mistral · LLaVA"],
        ["Skill plugins", "clipboard · system stats"],
        ["SQLite memory", "facts across sessions"],
      ],
    ],
    stack: ["Python", "Ollama", "LLaVA", "SQLite", "Tkinter"],
  },
  {
    id: "signlearn",
    name: "sign-learn",
    shape: "hand",
    period: "2026",
    kind: "Computer vision · in the browser",
    repo: "sign-learn",
    demo: "https://sign-learn-three.vercel.app",
    accent: "#2ee6b0",
    stats: [["21", "hand landmarks per frame"], ["91%", "on later, unseen frames"], ["0", "servers: video never leaves the device"]],
    one: "Teaches the ASL fingerspelling alphabet through your webcam, reading the letter you sign in real time, entirely in the browser.",
    problem:
      "Pixel-based sign classifiers need huge datasets and break when the background or lighting changes. sign-learn classifies the shape of the hand, not the picture of it, and runs on the learner's own device so no video is ever uploaded.",
    key: [
      "MediaPipe hand tracking in the browser, GPU with CPU fallback",
      "200-tree random forest reimplemented in TypeScript",
      "Live reading, word spelling, eight practice modes and 3D reference hands",
    ],
    built: [
      "MediaPipe HandLandmarker tracks 21 hand landmarks per frame in the browser. Each pose is normalised (wrist origin, palm scale, mirrored to the training hand) so the model sees the shape of the hand, not where it sits in the frame.",
      "A random forest with scikit-learn's default algorithm, rewritten in TypeScript and saved in a compact binary format, trained on 50,871 photos. Training and the browser share one implementation of features and prediction, checked by unit tests.",
      "An honest evaluation: a random split scores 98.5%, but neighbouring video frames leak between train and test, so the headline is 91.1% on the later 20% of each recording. Confidence is shown as tree agreement, never as a probability.",
      "A learning product around it: a spelling mode with hold-to-type, eight practice session types with streaks and achievements, rotatable 3D hands for all 26 letters built from real landmark data, and local-only progress you can export or delete.",
    ],
    detail:
      "Normalising the landmarks was the biggest win: on the same test photos with the hand moved and resized in frame, accuracy rose from 76.7% with the original raw coordinates to 98.5%.",
    arch: [
      [["Webcam", "getUserMedia"]],
      [["MediaPipe", "21 hand landmarks · WASM"]],
      [
        ["Random forest", "200 trees · TypeScript"],
        ["Coach", "smoothing · hold to accept"],
      ],
    ],
    stack: ["Next.js", "TypeScript", "MediaPipe", "three.js", "IndexedDB"],
  },
];

export type More = { name: string; kind: string; thumb: "vault" | "match" | "graph"; repo: string; desc: string; tags: string[] };

export const more: More[] = [
  { name: "Vote-Vault", kind: "Computer vision · identity", thumb: "vault", repo: "Vote-Vault", desc: "Online voting secured by face recognition. Each voter is verified by their face, so every person gets exactly one vote.", tags: ["python", "face-recognition", "html"] },
  { name: "resume-analyzer", kind: "NLP · matching", thumb: "match", repo: "resume-analyzer", desc: "NLP that pulls skills and keywords out of a resume, scores them against a job description and shows what is missing.", tags: ["python", "nlp"] },
  { name: "research-agent", kind: "Agents · research", thumb: "graph", repo: "enterprise-ai-research-agent", desc: "An AI research agent that combines web search, Wikipedia and document analysis, and streams its answers with history.", tags: ["react", "vite", "tailwind", "framer-motion"] },
];

export type Step = { n: string; name: string; title: string; body: string; skills: string[]; usedIn: PreviewKey[] };

/** The four stages every project moves through, shown as the 3D pipeline. */
export const pipeline: Step[] = [
  {
    n: "01", name: "Data", title: "Data that holds up",
    body: "Every model starts as a data problem. I build the pipelines: landmark extraction from image sets, live webcam collection tools, chunked and versioned documents, all stored in SQL or as vectors.",
    skills: ["Python", "NumPy", "pandas", "OpenCV", "SQL", "PostgreSQL", "SQLite"],
    usedIn: ["signlearn", "northstar", "deepscan"],
  },
  {
    n: "02", name: "Vision", title: "Models that see",
    body: "AI-image detection with a Vision Transformer running in the browser, occlusion maps that show exactly which parts of a picture decided the answer, and hand-pose classification on MediaPipe landmarks.",
    skills: ["PyTorch", "Vision Transformers", "ONNX", "Occlusion maps", "MediaPipe", "scikit-learn"],
    usedIn: ["deepscan", "signlearn"],
  },
  {
    n: "03", name: "Language", title: "Models that read and reason",
    body: "Retrieval-augmented generation over private documents with pgvector, grounding prompts that refuse rather than guess, and local agents on Ollama with memory and tool-using skills.",
    skills: ["RAG", "pgvector", "Embeddings", "Groq", "Ollama", "Mistral", "LLaVA"],
    usedIn: ["northstar", "luna"],
  },
  {
    n: "04", name: "Product", title: "Shipped, not stuck in a notebook",
    body: "Models go behind FastAPI and Flask services with async inference, auth and history, and get interfaces people can use: dashboards, live overlays, a desktop app.",
    skills: ["FastAPI", "Flask", "REST APIs", "React", "Docker", "SQLAlchemy"],
    usedIn: ["deepscan", "northstar", "luna", "signlearn"],
  },
];

export const extraSkills = [
  { label: "Languages", value: "Python, Java, JavaScript, C++" },
  { label: "Tools", value: "Git, GitHub, Linux, Docker, JIRA, GitHub Copilot, Claude AI" },
];

/** Outer ring: tools. Inner ring: methods. */
export const toolkit = {
  tools: ["PyTorch", "OpenCV", "MediaPipe", "scikit-learn", "NumPy", "pandas", "Ollama", "Groq", "pgvector", "PostgreSQL", "FastAPI", "Flask", "Docker", "React"],
  methods: ["Computer vision", "RAG", "LLM agents", "Embeddings", "Explainability", "Vector search", "Local LLMs", "Classification"],
};

export const certifications = [
  { name: "Network Fundamentals", desc: "Protocols, IP addressing and data communication." },
  { name: "Artificial Intelligence Rudiments Workshop", desc: "An introduction to AI tools and real-world applications." },
];

export const caseById = (id: string) => cases.find((c) => c.id === id);
