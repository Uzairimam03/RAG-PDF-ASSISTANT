import express from "express";
import cors from "cors";
import multer from "multer";
import { Queue } from "bullmq";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { QdrantVectorStore } from "@langchain/qdrant";
import { ChatOllama } from "@langchain/ollama";
import dotenv from "dotenv";

dotenv.config();

const queue = new Queue("file-upload-queue", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

  filename: function (req, file, cb) {
    const uniqueSuffix =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({ storage });

const app = express();

app.use(cors());
app.use(express.json());


// --------------------
// HOME
// --------------------

app.get("/", (req, res) => {
  return res.json({
    status: "All Good",
  });
});


// --------------------
// PDF UPLOAD
// --------------------

app.post("/upload/pdf", upload.single("pdf"), async (req, res) => {
  try {
    await queue.add(
      "file-ready",
      JSON.stringify({
        filename: req.file.originalname,
        destination: req.file.destination,
        path: req.file.path,
      })
    );

    return res.json({
      message: "uploaded",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: error.message,
    });
  }
});


// --------------------
// CHAT / RAG
// --------------------

app.get("/chat", async (req, res) => {
  try {
    const userQuery = req.query.message;


  

    const embeddings = new HuggingFaceTransformersEmbeddings({
      modelName: "Xenova/all-MiniLM-L6-v2",
    });


    // --------------------
    // Connect to Qdrant
    // --------------------

    const vectorStore =
      await QdrantVectorStore.fromExistingCollection(
        embeddings,
        {
          url: process.env.QDRANT_URL,
          collectionName: "pdf_docs",
        }
      );


    // --------------------
    // Retriever
    // --------------------

    const retriever = vectorStore.asRetriever({
      k: 2,
    });


    // --------------------
    // Retrieve relevant PDF chunks
    // --------------------

    const result = await retriever.invoke(userQuery);


    // --------------------
    // Prepare context
    // --------------------

    const context = result
      .map((doc) => doc.pageContent)
      .join("\n\n");


    // --------------------
    // Ollama LLM
    // --------------------

    const llm = new ChatOllama({
      model: "llama3.2",
      temperature: 0,
    });


    // --------------------
    // Prompt
    // --------------------

    const SYSTEM_PROMPT = `
You are a helpful AI assistant.

Answer the user's question using ONLY the context provided below.

If the answer cannot be found in the context, say:
"I could not find the answer in the provided PDF."

Context:
${context}
`;


    // --------------------
    // Generate answer
    // --------------------

    const chatResult = await llm.invoke([
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: userQuery,
      },
    ]);


    // --------------------
    // Response
    // --------------------

    return res.json({
      message: chatResult.content,
      docs: result,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: error.message,
    });
  }
});


app.listen(8000, () => {
  console.log("Server started on PORT: 8000");
});