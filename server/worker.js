import fs from "fs";
import { Worker } from "bullmq";
import { QdrantVectorStore } from "@langchain/qdrant";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import dotenv from "dotenv";
import path from "path";

dotenv.config();

console.log("=================================");
console.log("🚀 Worker starting...");
console.log("QDRANT_URL:", process.env.QDRANT_URL);
console.log("OPENAI KEY EXISTS:", Boolean(process.env.OPENAIKEY));
console.log("=================================");

const worker = new Worker(
  "file-upload-queue",

  async (job) => {
    console.log("\n=================================");
    console.log("📦 JOB STARTED");
    console.log("Job ID:", job.id);
    console.log("Job data:", job.data);
    console.log("=================================");

    try {
      // --------------------------------
      // 1. Parse job data
      // --------------------------------

      const data =
        typeof job.data === "string" ? JSON.parse(job.data) : job.data;

      console.log("1️⃣ Parsed data:", data);

      if (!data.path) {
        throw new Error("PDF path is missing from job data");
      }

      const pdfPath = path.resolve(data.path.trim());

      console.log("📄 Relative path:", data.path);
      console.log("📄 Absolute path:", pdfPath);
      console.log("📄 File exists:", fs.existsSync(pdfPath));

      if (!fs.existsSync(pdfPath)) {
        throw new Error(`PDF does not exist: ${pdfPath}`);
      }

      // --------------------------------
      // 2. Load PDF
      // --------------------------------

      console.log("2️⃣ Loading PDF...");

      const loader = new PDFLoader(pdfPath);

      const docs = await loader.load();

      console.log("✅ PDF loaded successfully");
      console.log("Number of pages:", docs.length);

      if (!docs.length) {
        throw new Error("PDF contains no documents/pages");
      }

      console.log("First page preview:", docs[0].pageContent.substring(0, 200));

      // --------------------------------
      // 3. Split PDF into chunks
      // --------------------------------

      console.log("\n3️⃣ Splitting PDF...");

      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 300,
        chunkOverlap: 50,
      });

      const texts = await splitter.splitDocuments(docs);

      console.log("✅ Splitting completed");
      console.log("Total chunks:", texts.length);

      if (!texts.length) {
        throw new Error("No chunks were created");
      }

      console.log("First chunk:", texts[0].pageContent.substring(0, 300));

      // --------------------------------
      // 4. Check environment variables
      // --------------------------------

      console.log("\n4️⃣ Checking environment...");

      if (!process.env.QDRANT_URL) {
        throw new Error("QDRANT_URL is missing");
      }

      if (!process.env.OPENAIKEY) {
        throw new Error("OPENAIKEY is missing");
      }

      console.log("Qdrant URL:", process.env.QDRANT_URL);
      console.log("OpenAI API key exists:", Boolean(process.env.OPENAIKEY));

      // --------------------------------
      // 5. Create embeddings
      // --------------------------------

      console.log("\n5️⃣ Creating OpenAI embeddings...");

      const embeddings = new HuggingFaceTransformersEmbeddings({
        modelName: "Xenova/all-MiniLM-L6-v2",
      });
      console.log("✅ Embeddings object created");

      // --------------------------------
      // 6. Connect/Create Qdrant collection
      // --------------------------------

      console.log("\n6️⃣ Creating Qdrant vector store...");

      const vectorStore = await QdrantVectorStore.fromDocuments(
        texts,
        embeddings,
        {
          url: process.env.QDRANT_URL,
          collectionName: "pdf_docs",
        },
      );

      console.log("✅ QdrantVectorStore.fromDocuments() completed");

      // --------------------------------
      // 7. Success
      // --------------------------------

      console.log("\n=================================");
      console.log("🎉 SUCCESS");
      console.log("PDF:", data.filename);
      console.log("Pages:", docs.length);
      console.log("Chunks:", texts.length);
      console.log("Collection: pdf_docs");
      console.log("=================================");

      return {
        success: true,
        filename: data.filename,
        pages: docs.length,
        chunks: texts.length,
        collection: "pdf_docs",
      };
    } catch (error) {
      console.error("\n=================================");
      console.error("❌ PDF PROCESSING FAILED");
      console.error("=================================");

      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Full error:", error);

      throw error;
    }
  },

  {
    concurrency: 1,

    connection: {
      host: "localhost",
      port: 6379,
    },
  },
);

// --------------------------------
// BullMQ events
// --------------------------------

worker.on("ready", () => {
  console.log("🟢 Worker is ready");
});

worker.on("completed", (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

worker.on("failed", (job, error) => {
  console.error("\n=================================");
  console.error(`❌ Job ${job?.id} FAILED`);
  console.error("=================================");
  console.error(error);
});

worker.on("error", (error) => {
  console.error("❌ Worker error:", error);
});
