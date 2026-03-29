"use client";

import { useState } from "react";
import { useAskAIMutation } from "../store/api/apiSlice";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);

  const [askAI, { data, isLoading }] = useAskAIMutation();

  // 🔹 Upload files
  const handleUpload = async () => {
    if (!files) return;

    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("files", file);
    });

    await fetch("http://localhost:3001/api/upload", {
      method: "POST",
      body: formData,
    });

    alert("Files uploaded & processed ✅");
  };

  const handleAsk = async () => {
    await askAI({ question });
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>🤖 ERP AI Assistant</h1>

      {/* Upload Section */}
      <input
        type="file"
        multiple
        onChange={(e) => setFiles(e.target.files)}
      />
      <button onClick={handleUpload}>Upload</button>

      <hr />

      {/* Chat Section */}
      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask question..."
      />

      <button onClick={handleAsk}>Ask</button>

      {isLoading && <p>Thinking...</p>}

      {data && <p>{data.answer}</p>}
    </div>
  );
}