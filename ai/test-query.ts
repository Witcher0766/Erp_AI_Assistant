import axios from "axios";
import dotenv from "dotenv";
import path from "path";

// Automatically resolves relative to process.cwd() (the ai/ folder)
dotenv.config({ path: path.resolve(process.cwd(), "../backend/.env") });

const CHROMA_URL = process.env.CHROMA_DB_URL!;
const CHROMA_BASE = `${CHROMA_URL}/api/v2/tenants/default_tenant/databases/default_database`;
const OLLAMA_URL = process.env.OLLAMA_BASE_URL!;
const MODEL = process.env.MODEL_NAME || "mistral";

// Helper: generate embedding via Ollama
async function getEmbedding(text: string): Promise<number[]> {
  const res = await axios.post(`${OLLAMA_URL}/api/embed`, {
    model: MODEL,
    input: text,
  });
  return res.data.embeddings[0];
}

async function queryAI(question: string) {
  // Step 1: Get Collection ID then Query Chroma
  const getRes = await axios.get(`${CHROMA_BASE}/collections/erp_docs`);
  const collectionId = getRes.data.id;

  // Generate embedding for the question
  const queryEmbedding = await getEmbedding(question);

  const chromaRes = await axios.post(
    `${CHROMA_BASE}/collections/${collectionId}/query`,
    {
      query_embeddings: [queryEmbedding],
      n_results: 2,
    }
  );

  const context = chromaRes.data.documents.flat().join("\n");

  // Step 2: Send to Ollama
  const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
    model: MODEL,
    prompt: `
    You are an ERP assistant.
    Context: ${context}
    Question: ${question}
    Answer:
    `,
    stream: false,
  });

  console.log(response.data.response);
}

queryAI("What is John's salary?");