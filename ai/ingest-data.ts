import axios from "axios";
import dotenv from "dotenv";
import path from "path";

// Automatically resolves relative to process.cwd() (the ai/ folder)
dotenv.config({ path: path.resolve(process.cwd(), "../backend/.env") });

const CHROMA_URL = process.env.CHROMA_DB_URL || "http://localhost:8000";
const CHROMA_BASE = `${CHROMA_URL}/api/v2/tenants/default_tenant/databases/default_database`;
const OLLAMA_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const MODEL = process.env.MODEL_NAME || "mistral";

const collectionName = "erp_docs";

// Helper: generate embedding via Ollama
async function getEmbedding(text: string): Promise<number[]> {
  const res = await axios.post(`${OLLAMA_URL}/api/embed`, {
    model: MODEL,
    input: text,
  });
  return res.data.embeddings[0];
}

const documents = [
  {
    id: "1",
    text: "Employee John works in HR department with salary 50000",
  },
  {
    id: "2",
    text: "Invoice #123 belongs to client ABC Pvt Ltd amount 25000",
  },
];

async function ingest() {
  try {
    // 1. Get or Create collection
    let collectionId;
    try {
      const getRes = await axios.get(`${CHROMA_BASE}/collections/${collectionName}`);
      collectionId = getRes.data.id;
    } catch (e: any) {
      if (e.response && e.response.status === 404) {
        const createRes = await axios.post(`${CHROMA_BASE}/collections`, {
          name: collectionName,
        });
        collectionId = createRes.data.id;
      } else {
        throw e;
      }
    }

    // 2. Generate embeddings for each document
    const embeddings = [];
    for (const doc of documents) {
      const emb = await getEmbedding(doc.text);
      embeddings.push(emb);
    }

    // 3. Add documents with embeddings
    await axios.post(
      `${CHROMA_BASE}/collections/${collectionId}/add`,
      {
        ids: documents.map((d) => d.id),
        documents: documents.map((d) => d.text),
        embeddings: embeddings,
      }
    );

    console.log("✅ Data ingested into ChromaDB");
  } catch (err) {
    console.error(err);
  }
}

ingest();