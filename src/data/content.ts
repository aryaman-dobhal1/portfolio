// All site copy lives here. Edit this file to change what the portfolio says.

export const profile = {
  name: "Aryaman",
  role: "Full-stack developer, ML + AI",
  intro:
    "Computer science undergrad at Chitkara University. I build React, Node, Flask and FastAPI products, then wire computer vision and LLMs into them.",
  email: "aryamandobhal11@gmail.com",
  linkedin: "https://www.linkedin.com/in/aryaman-dobhal-a8961a322",
  linkedinLabel: "in/aryaman-dobhal",
  github: "https://github.com/aryaman-dobhal1",
  githubLabel: "aryaman-dobhal1",
  resume: "/resume.pdf",
  university: "Chitkara University, Himachal Pradesh",
  degree: "B.E. Computer Science",
  graduating: "2027",
  cgpa: "8.11",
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
    kind: "Full-stack · computer vision",
    repo: "DeepScan",
    one: "Checks images, video and live webcam feeds for deepfake manipulation, and shows its working.",
    problem:
      "A bare “fake or real” score is hard to trust. DeepScan shows where the model looked, frame by frame, and hands you a report you can pass on.",
    key: [
      "Upload, paste a URL or scan a live webcam",
      "Grad-CAM heatmaps, verdict ring and frame timeline",
      "Accounts, scan history and forensic PDF export",
    ],
    built: [
      "Upload a file, paste a URL or scan a live webcam. Results come back as a verdict ring, confidence metrics, a frame-by-frame video timeline and Grad-CAM heatmaps of where the model looked.",
      "A FastAPI backend with async SQLAlchemy over SQLite: user accounts, scan history with aggregate stats, and forensic PDF report export.",
      "React interfaces for upload, prediction display and confidence visualisation, built from reusable components: UploadZone, VerdictRing, HeatmapCard, VideoTimeline, ForensicTable.",
      "Inference runs asynchronously, so the interface stays responsive while a scan is in progress.",
    ],
    detail:
      "The detector service switches between a deterministic mock and the real EfficientNet-B7 and Xception weights, so the whole frontend could be built and tested before the models were ready.",
    arch: [
      [["React + Vite", "Detect · Live cam · History · Reports"]],
      [["FastAPI", "scan · history · export · auth"]],
      [
        ["Detector", "EfficientNet-B7 · Xception · Grad-CAM"],
        ["SQLite", "async SQLAlchemy"],
        ["PDF engine", "forensic reports"],
      ],
    ],
    stack: ["React", "Vite", "FastAPI", "Python", "PyTorch", "SQLAlchemy", "SQLite", "Docker"],
  },
  {
    id: "northstar",
    name: "Northstar",
    shape: "north",
    period: "2026",
    kind: "Full-stack · RAG",
    repo: "rag-agent-v1",
    one: "A knowledge assistant that answers only from your documents, and shows the page each answer came from.",
    problem:
      "Teams want to question their own documents without the model filling gaps from memory. Every answer has to trace back to a source, or be refused.",
    key: [
      "Answers only from connected PDF and DOCX files",
      "pgvector search with document, version and page on every answer",
      "Resumable, checkpointed background ingestion",
    ],
    built: [
      "Connect knowledge sources, upload PDF and DOCX files with versioning, and ask questions answered only from those documents, stored user memory and a small set of reference facts.",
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
    kind: "Desktop agent · local LLM",
    repo: "Luna---AI-Desktop-Agent",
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
    kind: "Computer vision · real time",
    repo: "sign-learn",
    one: "Reads American Sign Language letters from a live webcam, in real time.",
    problem:
      "Pixel-based sign classifiers need huge datasets and break when the background or lighting changes. sign-learn classifies the shape of the hand, not the picture of it.",
    key: [
      "21 MediaPipe hand landmarks tracked per frame",
      "Random-forest classifier trained on landmark vectors",
      "Live letter prediction with a confidence score",
    ],
    built: [
      "MediaPipe tracks 21 hand landmarks per frame. Each pose is flattened into a coordinate vector, so the model sees the shape of the hand rather than the background.",
      "A data pipeline with two sources: a batch extractor that turns an image dataset into per-letter CSVs, and a live collection tool where you pick a letter on the keyboard and save samples straight from the webcam.",
      "A 200-tree random forest trained on the landmark vectors, with a stratified train/test split and a per-class report.",
      "Real-time prediction from the webcam, with the predicted letter and its confidence drawn over the frame.",
    ],
    detail:
      "Training on 63 landmark coordinates instead of raw pixels keeps the model small enough to run in real time on a laptop CPU, and makes it far less sensitive to lighting and background.",
    arch: [
      [["Webcam", "OpenCV capture"]],
      [["MediaPipe", "21 hand landmarks"]],
      [
        ["Random forest", "200 trees · scikit-learn"],
        ["Overlay", "letter + confidence"],
      ],
    ],
    stack: ["Python", "OpenCV", "MediaPipe", "scikit-learn", "NumPy", "pandas"],
  },
];

export type More = { name: string; thumb: "vault" | "match" | "graph"; repo: string; desc: string; tags: string[] };

export const more: More[] = [
  { name: "Vote-Vault", thumb: "vault", repo: "Vote-Vault", desc: "Online voting with face-recognition sign-in, so each person gets exactly one vote.", tags: ["python", "face-recognition", "html"] },
  { name: "resume-analyzer", thumb: "match", repo: "resume-analyzer", desc: "Pulls keywords from a resume and scores them against a job description to show what is missing.", tags: ["python", "nlp"] },
  { name: "research-agent", thumb: "graph", repo: "enterprise-ai-research-agent", desc: "A research dashboard with web search, Wikipedia and document analysis, streamed answers and history.", tags: ["react", "vite", "tailwind", "framer-motion"] },
];

export const layers: { name: string; skills: string; usedIn: PreviewKey[] }[] = [
  { name: "Interface", skills: "React.js, JavaScript ES6+, HTML5, CSS3, responsive UI", usedIn: ["deepscan", "northstar", "luna"] },
  { name: "Services", skills: "Node.js, Express.js, Flask, FastAPI, REST APIs, auth", usedIn: ["deepscan", "northstar"] },
  { name: "Data", skills: "SQL, MySQL, MongoDB, PostgreSQL, SQLite, data modeling", usedIn: ["deepscan", "northstar", "luna", "signlearn"] },
  { name: "Intelligence", skills: "Computer vision, LLM integration, RAG, Ollama, LLaVA", usedIn: ["deepscan", "northstar", "luna", "signlearn"] },
];

export const extraSkills = [
  { label: "Languages", value: "Python, Java, JavaScript, C++" },
  { label: "Tools", value: "Git, GitHub, Agile, JIRA, Linux, Docker, GitHub Copilot, Claude AI" },
  { label: "DSA", value: "Arrays, strings, stacks, queues, linked lists, recursion, sorting, searching, dynamic programming" },
];

export const marquee = ["React", "FastAPI", "PyTorch", "Node.js", "PostgreSQL", "pgvector", "Ollama", "OpenCV", "MediaPipe", "Flask", "MongoDB", "Docker", "Three.js", "RAG"];

export const certifications = [
  { name: "Network Fundamentals", desc: "Protocols, IP addressing and data communication." },
  { name: "Artificial Intelligence Rudiments Workshop", desc: "An introduction to AI tools and real-world applications." },
];

export const caseById = (id: string) => cases.find((c) => c.id === id);
