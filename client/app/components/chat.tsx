"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import * as React from "react";

interface Doc {
  pageContent?: string;
  metadata?: {
    loc?: {
      pageNumber?: number;
    };
    source?: string;
  };
}

interface IMessage {
  role: "assistant" | "user";
  content?: string;
  documents?: Doc[];
}

const ChatComponent: React.FC = () => {
  const [message, setMessage] = React.useState("");
  const [messages, setMessages] = React.useState<IMessage[]>([]);
  const [loading, setLoading] = React.useState(false);

  const handleSendChatMessage = async () => {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const res = await fetch(
        `http://localhost:8000/chat?message=${encodeURIComponent(userMessage)}`,
      );

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data?.message,
          documents: data?.docs,
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I could not process your request. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-white dark:bg-[#111111]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center px-4"></div>
      </header>

      {/* Chat */}
      <main className="mx-auto max-w-4xl px-4 pb-32 pt-8">
        {messages.length === 0 ? (
          /* Empty State */
          <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">
            <h2 className="text-3xl font-semibold tracking-tight">
              Ask anything
            </h2>

            <p className="mt-3 max-w-md text-[15px] leading-6 text-gray-500">
              Ask questions about your uploaded documents and get answers backed
              by relevant sources.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {messages.map((msg, index) => (
              <div key={index}>
                {msg.role === "user" ? (
                  /* ================= USER ================= */
                  <div className="flex justify-end">
                    <div className="max-w-[75%] rounded-2xl rounded-br-md bg-black px-5 py-3.5 shadow-sm">
                      <p className="text-[15px] font-medium leading-6 text-white">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* ================= ASSISTANT ================= */
                  <div className="flex gap-4">
                    {/* Avatar */}
                    <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black text-xs font-bold text-white shadow-sm">
                      AI
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* Answer */}
                      <div className="max-w-3xl">
                        <div className="whitespace-pre-wrap text-[15px] leading-7 text-foreground">
                          {msg.content}
                        </div>
                      </div>

                      {/* Sources */}
                      {msg.documents && msg.documents.length > 0 && (
                        <div className="mt-6 max-w-3xl">
                          <div className="mb-3 flex items-center gap-2">
                            <div className="h-px flex-1 bg-gray-200" />

                            <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                              Sources
                            </span>

                            <div className="h-px flex-1 bg-gray-200" />
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            {msg.documents.map((doc, docIndex) => (
                              <div
                                key={docIndex}
                                className="group rounded-xl border border-gray-200 bg-white dark:bg-[#111111] p-4 transition hover:border-gray-300 hover:shadow-sm"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-2">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-100 text-xs">
                                      📄
                                    </div>

                                    <span className="text-xs font-semibold text-gray-700">
                                      Document {docIndex + 1}
                                    </span>
                                  </div>

                                  {doc.metadata?.loc?.pageNumber && (
                                    <span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-500">
                                      Page {doc.metadata.loc.pageNumber}
                                    </span>
                                  )}
                                </div>

                                <p className="mt-3 line-clamp-4 text-xs leading-5 text-gray-500">
                                  {doc.pageContent}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Loading */}
            {loading && (
              <div className="flex gap-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black text-xs font-bold text-white">
                  AI
                </div>

                <div className="flex items-center gap-1 rounded-xl bg-gray-100 px-4 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" />
                  <span
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-background via-background to-transparent pb-4 pt-8">
        <div className="mx-auto max-w-3xl px-4">
          <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white dark:bg-[#111111] p-2 shadow-lg shadow-black/5 transition focus-within:border-gray-400 focus-within:shadow-xl">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendChatMessage();
                }
              }}
              placeholder="Ask a question..."
              disabled={loading}
              className="h-11 border-0 bg-transparent px-3 text-[15px] shadow-none focus-visible:ring-0"
            />

            <Button
              onClick={handleSendChatMessage}
              disabled={!message.trim() || loading}
              className="h-11 rounded-xl bg-black px-5 text-sm font-medium hover:bg-gray-800"
            >
              {loading ? "..." : "Send"}
            </Button>
          </div>

          <p className="mt-2 text-center text-[10px] text-gray-400">
            AI responses are generated from your uploaded documents.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatComponent;
