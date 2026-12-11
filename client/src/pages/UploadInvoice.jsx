import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import { uploadInvoice } from "../services/api";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png"];

export default function UploadInvoice() {
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validateFile = (selectedFile) => {
    if (!selectedFile) return false;

    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError("Please select a PDF, JPG or PNG file.");
      return false;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 10 MB.");
      return false;
    }

    setError("");
    return true;
  };

  const handleFile = (selectedFile) => {
    if (loading) return;

    if (validateFile(selectedFile)) {
      setFile(selectedFile);
      setProgress(0);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    if (loading) return;

    const selectedFile = event.dataTransfer.files[0];
    handleFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setProgress(0);

    try {
      const response = await uploadInvoice(file, (value) => {
        setProgress(value);
      });

      if (!response.success || !response.data?.invoiceData) {
        throw new Error(response.message || "Invoice processing failed.");
      }

      // Keep the result available during navigation.
      navigate("/review/new", {
        state: {
          invoice: response.data,
        },
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Unable to process this invoice.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    if (loading) return;

    setFile(null);
    setProgress(0);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Upload Invoice</h1>

        <p className="mt-2 text-sm text-gray-500">
          Upload an invoice to extract and verify its information.
        </p>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!loading) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => {
          if (!loading) fileInputRef.current?.click();
        }}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition ${
          dragging
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-white hover:border-blue-400"
        }`}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
          <Upload className="h-8 w-8 text-blue-600" />
        </div>

        <h2 className="mt-5 text-lg font-semibold text-gray-800">
          Drag and drop your invoice here
        </h2>

        <p className="mt-2 text-sm text-gray-500">Or click to browse files</p>

        <p className="mt-4 text-xs text-gray-400">
          PDF, JPG and PNG · Maximum size 10 MB
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="hidden"
          disabled={loading}
          onChange={(event) => {
            handleFile(event.target.files[0]);
          }}
        />
      </div>

      {file && (
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-blue-50 p-3">
              {file.type === "application/pdf" ? (
                <FileText className="h-6 w-6 text-blue-600" />
              ) : (
                <ImageIcon className="h-6 w-6 text-blue-600" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-gray-800">{file.name}</p>

              <p className="text-sm text-gray-500">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>

            {!loading && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  removeFile();
                }}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-red-500"
              >
                <X size={20} />
              </button>
            )}
          </div>

          {loading && (
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-gray-600">
                  Uploading and processing...
                </span>

                <span className="font-medium text-blue-600">{progress}%</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-gray-400">
                OCR and AI processing may continue after the file upload reaches
                100%.
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={!file || loading}
          onClick={handleUpload}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Processing invoice...
            </>
          ) : (
            <>
              <CheckCircle size={18} />
              Upload and process
            </>
          )}
        </button>
      </div>
    </div>
  );
}
