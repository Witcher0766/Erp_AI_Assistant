import express from "express";
import multer from "multer";
const { PDFParse } = require("pdf-parse");
import XLSX from "xlsx";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

const CHROMA_URL = process.env.CHROMA_DB_URL!;
const CHROMA_BASE = `${CHROMA_URL}/api/v2/tenants/default_tenant/databases/default_database`;
const OLLAMA_URL = process.env.OLLAMA_BASE_URL!;
const MODEL = process.env.MODEL_NAME || "mistral";
const COLLECTION = "erp_docs";

// Helper: generate embedding via Ollama
async function getEmbedding(text: string): Promise<number[]> {
  const res = await axios.post(`${OLLAMA_URL}/api/embed`, {
    model: MODEL,
    input: text,
  });
  return res.data.embeddings[0];
}

// 🔹 Extract text from PDF
async function extractPDF(filePath: string) {
  const parser = new PDFParse({ data: fs.readFileSync(filePath) });
  const result = await parser.getText();
  await parser.destroy();
  return result.text;
}

// 🔹 Extract text from Excel
function extractExcel(filePath: string) {
  const workbook = XLSX.readFile(filePath);
  let text = "";

  workbook.SheetNames.forEach((sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    const json = XLSX.utils.sheet_to_json(sheet);

    json.forEach((row: any) => {
      text += JSON.stringify(row) + "\n";
    });
  });

  return text;
}

// 🔹 Smart text chunking with overlap
function chunkText(text: string, maxChunkSize: number, overlap: number): string[] {
  const lines = text.split(/\n/);
  const chunks: string[] = [];
  let currentChunk = "";

  for (const line of lines) {
    if (currentChunk.length + line.length + 1 > maxChunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      // Keep overlap from end of previous chunk
      const overlapText = currentChunk.slice(-overlap);
      currentChunk = overlapText + line + "\n";
    } else {
      currentChunk += line + "\n";
    }
  }

  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

// 🔥 Upload API
router.post("/", upload.array("files"), async (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];

    let allDocs: any[] = [];

    for (const file of files) {
      let text = "";

      if (file.mimetype === "application/pdf") {
        text = await extractPDF(file.path);
      } else {
        text = extractExcel(file.path);
      }

      // Split into meaningful chunks with overlap
      const chunks = chunkText(text, 500, 50);

      for (const chunk of chunks) {
        const embedding = await getEmbedding(chunk);
        allDocs.push({
          id: uuidv4(),
          text: chunk,
          embedding,
        });
      }
    }

    // 🔹 Store in Chroma
    const getRes = await axios.get(`${CHROMA_BASE}/collections/${COLLECTION}`);
    const collectionId = getRes.data.id;

    await axios.post(`${CHROMA_BASE}/collections/${collectionId}/add`, {
      ids: allDocs.map((d) => d.id),
      documents: allDocs.map((d) => d.text),
      embeddings: allDocs.map((d) => d.embedding),
    });

    res.json({ message: "Files processed & stored in AI memory ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Upload failed" });
  }
});

export default router;