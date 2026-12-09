// Builds public/space.json: real sentence embeddings for every project and skill,
// cosine nearest neighbours in the full 384-d space, and a PCA projection to 3D.
// Run: node scripts/embed-space.mjs   (downloads all-MiniLM-L6-v2 once)
import { pipeline } from "@huggingface/transformers";
import { writeFileSync } from "node:fs";

const MODEL = "Xenova/all-MiniLM-L6-v2";

// kind: project | method | tool | lang. case: opens that case study.
const NODES = [
  ["deepscan", "DeepScan", "project", "Detects AI-generated faces in photos, video and live webcam with a Vision Transformer running in the browser, with occlusion maps showing which parts of the image decided the answer.", "deepscan"],
  ["northstar", "Northstar", "project", "Knowledge assistant that answers only from your PDF and DOCX documents using retrieval-augmented generation with pgvector and cites the page.", "northstar"],
  ["luna", "Luna", "project", "Local AI desktop agent that runs system tasks from plain-English commands with Ollama LLMs, plugin skills and persistent memory.", "luna"],
  ["signlearn", "sign-learn", "project", "Real-time American Sign Language letter recognition from a webcam using MediaPipe hand landmarks and a random forest classifier.", "signlearn"],
  ["votevault", "Vote-Vault", "project", "Online voting secured by face recognition so each verified person votes exactly once."],
  ["resume", "resume-analyzer", "project", "NLP tool that extracts skills and keywords from a resume and scores them against a job description."],
  ["research", "research-agent", "project", "AI research agent combining web search, Wikipedia and document analysis with streamed answers."],

  ["cv", "Computer vision", "method", "Computer vision: teaching models to understand images and video."],
  ["deepfake", "Deepfake detection", "method", "Detecting manipulated or synthetic faces in images and video."],
  ["gradcam", "Grad-CAM", "method", "Grad-CAM heatmaps that show which pixels a neural network looked at."],
  ["face", "Face recognition", "method", "Recognising and verifying a person from their face."],
  ["landmarks", "Hand landmarks", "method", "Tracking 21 hand keypoints per frame to read hand pose."],
  ["classify", "Classification", "method", "Supervised classification: predicting a label with a confidence score."],
  ["rf", "Random forest", "method", "Random forest ensemble of decision trees for tabular classification."],
  ["vit", "Vision Transformer", "method", "Vision Transformer neural network that classifies images from patches with attention."],
  ["occlusion", "Occlusion maps", "method", "Occlusion sensitivity: hiding parts of an image to measure which regions a model relied on."],
  ["rag", "RAG", "method", "Retrieval-augmented generation: grounding LLM answers in retrieved documents."],
  ["embeddings", "Embeddings", "method", "Text embeddings: turning sentences into vectors that capture meaning."],
  ["vsearch", "Vector search", "method", "Vector similarity search for nearest neighbours by cosine distance."],
  ["grounding", "Grounded prompts", "method", "Prompts that refuse when the context does not contain the answer, and cite sources."],
  ["agents", "LLM agents", "method", "LLM agents that use tools and skills to take actions."],
  ["localllm", "Local LLMs", "method", "Running large language models locally on your own machine, offline and private."],
  ["memory", "Persistent memory", "method", "Long-term memory: extracting facts from conversations and recalling them later."],
  ["nlp", "Keyword extraction", "method", "Natural language processing to extract keywords and skills from text."],
  ["ocr", "OCR", "method", "Optical character recognition: reading text from scanned documents."],
  ["async", "Async inference", "method", "Running model inference asynchronously so the interface stays responsive."],
  ["realtime", "Real-time video", "method", "Processing live webcam video frame by frame in real time."],

  ["pytorch", "PyTorch", "tool", "PyTorch deep learning framework for training neural networks."],
  ["opencv", "OpenCV", "tool", "OpenCV library for image processing and webcam capture."],
  ["mediapipe", "MediaPipe", "tool", "MediaPipe for hand, face and pose tracking."],
  ["sklearn", "scikit-learn", "tool", "scikit-learn for classical machine learning models and evaluation."],
  ["numpy", "NumPy", "tool", "NumPy arrays for numerical computing."],
  ["pandas", "pandas", "tool", "pandas dataframes for cleaning and analysing tabular data."],
  ["onnx", "ONNX Runtime", "tool", "ONNX Runtime and WebGPU for running neural networks in the web browser."],
  ["ollama", "Ollama", "tool", "Ollama for serving local LLMs like Mistral and LLaVA."],
  ["llava", "LLaVA", "tool", "LLaVA vision-language model that can describe the screen."],
  ["mistral", "Mistral", "tool", "Mistral open-weight large language model."],
  ["groq", "Groq", "tool", "Groq API for fast LLM inference."],
  ["pgvector", "pgvector", "tool", "pgvector extension for storing embeddings and vector search in PostgreSQL."],
  ["postgres", "PostgreSQL", "tool", "PostgreSQL relational database."],
  ["sqlite", "SQLite", "tool", "SQLite embedded database for local storage."],
  ["supabase", "Supabase", "tool", "Supabase storage for private files."],
  ["fastapi", "FastAPI", "tool", "FastAPI Python web framework for building REST APIs."],
  ["flask", "Flask", "tool", "Flask lightweight Python web framework."],
  ["docker", "Docker", "tool", "Docker containers for packaging and deploying services."],
  ["react", "React", "tool", "React for building user interfaces and dashboards."],
  ["tkinter", "Tkinter", "tool", "Tkinter for desktop app interfaces in Python."],

  ["python", "Python", "lang", "Python programming language."],
  ["javascript", "JavaScript", "lang", "JavaScript programming language for the web."],
  ["java", "Java", "lang", "Java programming language."],
  ["cpp", "C++", "lang", "C++ programming language."],
];

// The four pipeline stages; each node is coloured by the stage it is closest to.
const STAGES = [
  ["Data", "Data pipelines: collecting, cleaning, structuring and storing data in databases."],
  ["Vision", "Computer vision models that see: detecting faces, images, video and hand pose."],
  ["Language", "Language models that read and reason: LLMs, retrieval, embeddings and agents."],
  ["Product", "Shipping software products: APIs, web frameworks, interfaces and deployment."],
];

const embed = await pipeline("feature-extraction", MODEL, { dtype: "q8" });
const run = async (texts) => (await embed(texts, { pooling: "mean", normalize: true })).tolist();

const vecs = await run(NODES.map((n) => n[3]));
const stageV = await run(STAGES.map((s) => s[1]));
const n = vecs.length, d = vecs[0].length;
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

// Nearest neighbours by cosine similarity (vectors are unit length).
const nn = vecs.map((v, i) => vecs.map((w, j) => [j, dot(v, w)]).filter(([j]) => j !== i).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([j, s]) => [j, +s.toFixed(3)]));
const cat = vecs.map((v) => { let best = 0; stageV.forEach((s, k) => { if (dot(v, s) > dot(v, stageV[best])) best = k; }); return best; });

// PCA to 3D via the Gram matrix (n is small) with power iteration + deflation.
const mean = Array.from({ length: d }, (_, k) => vecs.reduce((s, v) => s + v[k], 0) / n);
const X = vecs.map((v) => v.map((x, k) => x - mean[k]));
let G = X.map((a) => X.map((b) => dot(a, b)));
const comps = [];
for (let c = 0; c < 3; c++) {
  let u = Array.from({ length: n }, () => Math.random() - 0.5);
  let lam = 0;
  for (let it = 0; it < 500; it++) {
    const w = G.map((row) => dot(row, u));
    lam = Math.sqrt(dot(w, w)); u = w.map((x) => x / lam);
  }
  const comp = Array.from({ length: d }, (_, k) => X.reduce((s, row, i) => s + row[k] * u[i], 0) / Math.sqrt(lam));
  comps.push(comp);
  G = G.map((row, i) => row.map((g, j) => g - lam * u[i] * u[j]));
}
const proj = (v) => comps.map((c) => c.reduce((s, x, k) => s + x * (v[k] - mean[k]), 0));
const raw = vecs.map(proj);
const scale = [0, 1, 2].map((k) => 3 / Math.max(...raw.map((p) => Math.abs(p[k]))));
let pos = raw.map((p) => p.map((x, k) => x * scale[k]));

// Light relaxation so labels don't sit on top of each other; keeps the layout honest.
for (let it = 0; it < 60; it++) {
  pos = pos.map((p, i) => {
    const q = [...p];
    pos.forEach((o, j) => {
      if (i === j) return;
      const dx = p[0] - o[0], dy = p[1] - o[1], dz = p[2] - o[2], dd = Math.hypot(dx, dy, dz) || 1e-3;
      if (dd < 0.55) { const f = (0.55 - dd) * 0.25 / dd; q[0] += dx * f; q[1] += dy * f; q[2] += dz * f; }
    });
    return q;
  });
}

// Unit vectors quantised to int8 for the in-browser query.
const q8 = Buffer.from(Int8Array.from(vecs.flat().map((x) => Math.max(-127, Math.min(127, Math.round(x * 127))))).buffer).toString("base64");

const out = {
  model: MODEL, dim: d, stages: STAGES.map((s) => s[0]),
  mean: mean.map((x) => +x.toFixed(5)), comps: comps.map((c) => c.map((x) => +x.toFixed(5))), scale,
  nodes: NODES.map(([id, label, kind, , cs], i) => ({ id, label, kind, case: cs ?? null, cat: cat[i], p: pos[i].map((x) => +x.toFixed(3)), nn: nn[i] })),
  vecs: q8,
};
writeFileSync(new URL("../public/space.json", import.meta.url), JSON.stringify(out));
console.log(`${n} nodes, dim ${d}`);
for (const i of [0, 1, 2, 3]) console.log(NODES[i][1], "→", nn[i].slice(0, 4).map(([j, s]) => `${NODES[j][1]} ${s}`).join(", "));
console.log("stages:", NODES.map((nd, i) => `${nd[1]}:${STAGES[cat[i]][0][0]}`).join(" "));
