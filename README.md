#  Chat With PDF — AI RAG Document Assistant

An AI-powered document assistant that allows users to upload PDF documents and ask questions about their content.

The application uses **Retrieval-Augmented Generation (RAG)** to retrieve relevant information from uploaded documents before generating an answer, helping the AI respond using the actual content of the documents.

## ✨ Features

* 📄 Upload PDF documents
* 🧠 Retrieval-Augmented Generation (RAG)
* 🔎 Semantic similarity search
* 🤗 Hugging Face embeddings
* 🗄️ Qdrant vector database
* 🦜 LangChain document processing and retrieval
* 🦙 Ollama for local LLM inference
* ⚡ Valkey for caching/infrastructure
* 🔐 Clerk authentication
* 🐳 Docker-based infrastructure
* 💬 Conversational question answering
* 📚 Display relevant document sources
* 🌙 Dark and light mode
* 📱 Responsive UI
* ⚡ Next.js application

## 🏗️ Architecture

```text
                         ┌─────────────────────┐
                         │       User          │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │     Next.js UI      │
                         │                     │
                         │  PDF Upload / Chat  │
                         └──────────┬──────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
                    ▼                               ▼
          ┌─────────────────┐             ┌─────────────────┐
          │   PDF Upload    │             │  Chat Request   │
          └────────┬────────┘             └────────┬────────┘
                   │                               │
                   ▼                               ▼
          ┌─────────────────┐             ┌─────────────────┐
          │ Document Loader │             │ Query Embedding │
          └────────┬────────┘             └────────┬────────┘
                   │                               │
                   ▼                               ▼
          ┌─────────────────┐             ┌─────────────────┐
          │ Text Chunking   │             │ Semantic Search │
          └────────┬────────┘             └────────┬────────┘
                   │                               │
                   ▼                               ▼
          ┌─────────────────┐             ┌─────────────────┐
          │ Hugging Face    │             │     Qdrant      │
          │   Embeddings    │◄───────────►│ Vector Database │
          └────────┬────────┘             └────────┬────────┘
                   │                               │
                   └──────────────┬────────────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │ Relevant Context│
                         └────────┬────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │     Ollama      │
                         │   Local LLM     │
                         └────────┬────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │    AI Answer    │
                         └─────────────────┘
```

## 🔄 RAG Pipeline

The application follows this workflow:

```text
PDF
 ↓
Document Loading
 ↓
Text Extraction
 ↓
Text Chunking
 ↓
Hugging Face Embeddings
 ↓
Qdrant Vector Database
 ↓
User Question
 ↓
Question Embedding
 ↓
Similarity Search
 ↓
Relevant Document Chunks
 ↓
Context + Question
 ↓
Ollama LLM
 ↓
Generated Answer + Sources
```

## 🛠️ Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* Lucide Icons

### AI / RAG

* LangChain
* Retrieval-Augmented Generation (RAG)
* Hugging Face Embeddings
* Ollama
* Vector similarity search

### Database / Infrastructure

* Qdrant
* Valkey
* Docker

### Authentication

* Clerk

## 📂 Project Structure

```text
chat-with-pdf/
│
├── client/
│   ├── app/
│   │   ├── components/
│   │   │   ├── chat.tsx
│   │   │   ├── file-upload.tsx
│   │   │   ├── theme-provider.tsx
│   │   │   └── theme-toggle.tsx
│   │   │
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   └── package.json
│
├── server/
│   ├── uploads/
│   ├── workers/
│   ├── routes/
│   ├── controllers/
│   └── package.json
│
├── docker-compose.yml
├── .env.example
└── README.md
```

> Adjust the structure above to match your actual repository.

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd chat-with-pdf
```

### 2. Install dependencies

Install the client dependencies:

```bash
cd client
npm install
```

Install the server dependencies:

```bash
cd ../server
npm install
```

### 3. Configure environment variables

Create `.env` files based on `.env.example`.

Example:

```env
# Client
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Server
QDRANT_URL=

# Ollama
OLLAMA_BASE_URL=

# Valkey
It is running inside the docker
```

Do not commit secrets or API keys to GitHub.

### 4. Start infrastructure

Start the required Docker services:

```bash
docker compose up -d
```

Depending on your configuration, this may start services such as:

```text
Qdrant
Valkey
Ollama
```

### 5. Start the backend

```bash
cd server
npm run dev
```

### 6. Start the frontend

```bash
cd client
npm run dev
```

Open:

```text
http://localhost:3000
```

## 🔐 Authentication

Authentication is handled using **Clerk**.

Users can:

* Sign up
* Sign in
* Manage their profile
* Sign out

Protected application functionality can be connected to the authenticated user through Clerk.

## 📚 How RAG Works in This Project

Traditional LLM applications may send a question directly to a language model:

```text
User Question
      ↓
     LLM
      ↓
   Answer
```

This project uses RAG:

```text
User Question
      ↓
Generate Query Embedding
      ↓
Search Qdrant
      ↓
Retrieve Relevant Chunks
      ↓
Build Context
      ↓
Send Context + Question to LLM
      ↓
Generate Answer
      ↓
Return Answer + Sources
```

This allows the application to answer questions based on the uploaded document rather than relying only on the model's pre-trained knowledge.

## 🎯 Example

### User

```text
What is hoisting in JavaScript?
```

### System

```text
Question
   ↓
Embedding
   ↓
Qdrant Similarity Search
   ↓
Relevant PDF Chunks
   ↓
Ollama
```

### Assistant

```text
Hoisting in JavaScript refers to the behavior where
declarations are processed before code execution...
```

The application can also display the relevant document source and page number used to generate the response.

## 🧠 What I Learned

Building this project helped me understand several concepts beyond basic CRUD development:

* How RAG pipelines work
* How embeddings represent text semantically
* How vector databases perform similarity search
* How document chunking affects retrieval quality
* How to connect LangChain components together
* How to run LLMs locally using Ollama
* How Docker can be used for AI infrastructure
* How authentication integrates into a modern Next.js application
* How to build a full-stack AI application

## 🔮 Future Improvements

* [ ] Streaming AI responses
* [ ] Multiple document collections
* [ ] Conversation history
* [ ] User-specific document isolation
* [ ] PDF preview
* [ ] Improved citation/source highlighting
* [ ] Retrieval evaluation
* [ ] Reranking retrieved documents
* [ ] Hybrid search
* [ ] Production deployment
* [ ] Background document processing
* [ ] Document management dashboard

## 👨‍💻 Author

**Uzair Imam**

Computer Science Graduate | MERN Stack Developer | AI/LLM Enthusiast

Interested in building full-stack applications and AI-powered developer tools.

## ⭐ Support

If you find this project useful, consider giving the repository a ⭐ on GitHub.
