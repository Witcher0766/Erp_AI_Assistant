import express from "express";
import dotenv from "dotenv";
import axios from "axios";
import cors from "cors";

import uploadRouter from "./routes/upload";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const CHROMA_URL = process.env.CHROMA_DB_URL!;
const OLLAMA_URL = process.env.OLLAMA_BASE_URL!;
const MODEL = process.env.MODEL_NAME || "mistral";

app.use("/api/upload", uploadRouter);

app.get("/", (req, res) => {
  res.send("ERP AI Assistant Backend Running 🚀");
});

const CHROMA_BASE = `${CHROMA_URL}/api/v2/tenants/default_tenant/databases/default_database`;

// Helper: generate embeddings via Ollama
async function getEmbedding(text: string): Promise<number[]> {
  const res = await axios.post(`${OLLAMA_URL}/api/embed`, {
    model: MODEL,
    input: text,
  });
  return res.data.embeddings[0];
}

app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;

    const getRes = await axios.get(`${CHROMA_BASE}/collections/erp_docs`);
    const collectionId = getRes.data.id;

    // Generate embedding for the question
    const queryEmbedding = await getEmbedding(question);

    const chromaRes = await axios.post(
      `${CHROMA_BASE}/collections/${collectionId}/query`,
      {
        query_embeddings: [queryEmbedding],
        n_results: 5,
      }
    );

    const context = chromaRes.data.documents.flat().join("\n");

    const ollamaRes = await axios.post(`${OLLAMA_URL}/api/generate`, {
      model: MODEL,
      prompt: `
You are an ERP AI assistant.

STRICT RULES:
- Answer ONLY from provided context
- If data not found → say "No data found"
- Be precise and structured

Context:
${context}

Question:
${question}

Answer:
`,
      stream: false,
    });

    res.json({ answer: ollamaRes.data.response });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI failed" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});