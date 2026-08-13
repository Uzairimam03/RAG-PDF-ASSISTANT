import FileUploadComponent from "./components/file-upload";
import ChatComponent from "./components/chat";

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-background">
      {/* Documents Sidebar */}
      <aside className="hidden w-[320px] shrink-0 border-r border-gray-200 bg-white dark:border-white/10 dark:bg-[#111111] lg:block">
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="border-b border-gray-100 px-5 py-4 dark:border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold tracking-tight">
                  Your Documents
                </h2>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Upload a PDF to start chatting
                </p>
              </div>

              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-sm dark:bg-white/10">
                📄
              </div>
            </div>
          </div>

          {/* Upload */}
          <div className="flex-1 overflow-y-auto p-4">
            <FileUploadComponent />
          </div>

          {/* Footer */}
          <div className="border-t border-gray-100 px-5 py-3 dark:border-white/10">
            <p className="text-center text-[10px] leading-4 text-gray-400">
              Your documents are used to provide
              <br />
              context-aware AI responses.
            </p>
          </div>
        </div>
      </aside>

      {/* Chat */}
      <main className="min-w-0 flex-1">
        <ChatComponent />
      </main>
    </div>
  );
}
