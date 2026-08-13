"use client";

import * as React from "react";
import {
  Upload,
  FileText,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";

const FileUploadComponent: React.FC = () => {
  const [uploading, setUploading] = React.useState(false);
  const [uploadedFile, setUploadedFile] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch(
        "http://localhost:8000/upload/pdf",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      setUploadedFile(file.name);
    } catch (error) {
      console.error(error);
      setError("Failed to upload PDF. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleFileUploadButtonClick = () => {
    if (uploading) return;

    const input = document.createElement("input");

    input.type = "file";
    input.accept = "application/pdf";

    input.addEventListener("change", () => {
      const file = input.files?.[0];

      if (file) {
        handleFileUpload(file);
      }
    });

    input.click();
  };

  const removeFile = () => {
    setUploadedFile(null);
    setError(null);
  };

  return (
    <div className="w-full">
      {!uploadedFile ? (
        <>
          <button
            type="button"
            onClick={handleFileUploadButtonClick}
            disabled={uploading}
            className="group w-full rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-left transition-all hover:border-gray-400 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/20 dark:hover:bg-white/[0.06]"
          >
            <div className="flex flex-col items-center text-center">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-gray-200 transition-transform group-hover:scale-105 dark:bg-white/10 dark:ring-white/10">
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-gray-600 dark:text-gray-300" />
                ) : (
                  <Upload className="h-5 w-5 text-gray-700 dark:text-gray-300" />
                )}
              </div>

              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                {uploading ? "Uploading PDF..." : "Upload a PDF"}
              </h3>

              <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                {uploading
                  ? "Please wait while your document is uploaded."
                  : "Click here to choose a PDF document"}
              </p>

              {!uploading && (
                <span className="mt-4 rounded-lg bg-black px-3 py-2 text-xs font-medium text-white transition group-hover:bg-gray-800 dark:bg-white dark:text-black dark:group-hover:bg-gray-200">
                  Choose PDF
                </span>
              )}
            </div>
          </button>

          {!error && (
            <p className="mt-3 text-center text-[10px] text-gray-400">
              PDF files only
            </p>
          )}

          {error && (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 dark:border-red-900/50 dark:bg-red-950/30">
              <p className="text-center text-xs text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 dark:bg-white/10">
              <FileText className="h-5 w-5 text-gray-700 dark:text-gray-300" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                {uploadedFile}
              </p>

              <div className="mt-1 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />

                <span className="text-[11px] text-gray-500 dark:text-gray-400">
                  Uploaded successfully
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={removeFile}
              className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleFileUploadButtonClick}
            className="mt-4 w-full rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/10"
          >
            Upload another PDF
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUploadComponent;