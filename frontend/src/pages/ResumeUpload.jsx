
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function ResumeUpload() {
    const [file, setFile] = useState(null);
    const [dragging, setDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    // Validate selected PDF
    function handleFile(selectedFile) {
        if (!selectedFile) return;

        setError("");
        setResult(null);

        if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
            setError("Please select a PDF file.");
            return;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError("File size must not exceed 5 MB.");
            return;
        }

        setFile(selectedFile);
    }

    // Upload resume to FastAPI
    async function uploadResume() {
        if (!file) return;

        setUploading(true);
        setError("");
        setResult(null);

        try {
            // Get Supabase access token
            const { data, error: authError } =
                await supabase.auth.getSession();

            if (authError || !data.session) {
                throw new Error("Please log in again.");
            }

            const token = data.session.access_token;

            // Prepare PDF
            const formData = new FormData();
            formData.append("file", file);

            // Send request to backend
            const response = await fetch(
                "http://127.0.0.1:8000/resume/upload",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const responseData = await response.json();

            if (!response.ok) {
                throw new Error(
                    responseData.detail || "Resume upload failed."
                );
            }

            setResult(responseData);

        } catch (err) {
            setError(err.message || "Something went wrong.");
        } finally {
            setUploading(false);
        }
    }

    // Reset upload
    function resetUpload() {
        setFile(null);
        setResult(null);
        setError("");
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-4xl mx-auto">

                {/* Page Heading */}
                <h1 className="text-3xl font-bold mb-2">
                    Resume Analysis
                </h1>

                <p className="text-slate-400 mb-8">
                    Upload your resume to begin your CareerLens journey.
                </p>

                {/* Upload Area */}
                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragging(false);
                        handleFile(e.dataTransfer.files[0]);
                    }}
                    className={`border-2 border-dashed rounded-2xl p-12 text-center transition
                    ${
                        dragging
                            ? "border-blue-400 bg-blue-500/10"
                            : "border-slate-700 bg-slate-900"
                    }`}
                >
                    <div className="text-5xl mb-4">📄</div>

                    <h2 className="text-xl font-semibold mb-2">
                        Upload your resume
                    </h2>

                    <p className="text-slate-400 mb-6">
                        Drag and drop your PDF here, or browse files.
                    </p>

                    <input
                        type="file"
                        accept=".pdf,application/pdf"
                        id="resumeFile"
                        className="hidden"
                        onChange={(e) => {
                            handleFile(e.target.files[0]);
                            e.target.value = "";
                        }}
                    />

                    <label
                        htmlFor="resumeFile"
                        className="inline-block bg-blue-600 hover:bg-blue-500
                        px-6 py-3 rounded-lg cursor-pointer font-medium"
                    >
                        Browse Files
                    </label>

                    <p className="text-xs text-slate-500 mt-4">
                        PDF only · Maximum size: 5 MB
                    </p>
                </div>

                {/* Selected File */}
                {file && (
                    <div className="mt-6 bg-slate-900 border border-slate-800
                    rounded-xl p-5 flex items-center justify-between">

                        <div>
                            <p className="font-medium">{file.name}</p>

                            <p className="text-sm text-slate-400">
                                {(file.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                        </div>

                        <button
                            onClick={resetUpload}
                            disabled={uploading}
                            className="text-red-400 hover:text-red-300
                            disabled:opacity-50"
                        >
                            Remove
                        </button>
                    </div>
                )}

                {/* Upload Button */}
                {file && !result && (
                    <button
                        onClick={uploadResume}
                        disabled={uploading}
                        className="mt-6 w-full bg-blue-600 hover:bg-blue-500
                        disabled:opacity-50 px-6 py-3 rounded-lg font-semibold"
                    >
                        {uploading
                            ? "Uploading and extracting..."
                            : "Upload Resume"}
                    </button>
                )}

                {/* Error Message */}
                {error && (
                    <div className="mt-6 p-4 bg-red-500/10 border
                    border-red-500/30 text-red-400 rounded-lg">
                        {error}
                    </div>
                )}

                {/* Successful Extraction */}
                {result && (
                    <div className="mt-6 bg-slate-900 border
                    border-slate-800 rounded-xl p-6">

                        <h2 className="text-xl font-semibold
                        text-green-400 mb-4">
                            Resume processed successfully!
                        </h2>

                        <div className="grid grid-cols-2 gap-4 mb-6">

                            <div className="bg-slate-950 p-4 rounded-lg">
                                <p className="text-sm text-slate-400">
                                    Pages
                                </p>
                                <p className="text-2xl font-bold">
                                    {result.page_count}
                                </p>
                            </div>

                            <div className="bg-slate-950 p-4 rounded-lg">
                                <p className="text-sm text-slate-400">
                                    Characters extracted
                                </p>
                                <p className="text-2xl font-bold">
                                    {result.character_count}
                                </p>
                            </div>

                        </div>

                        <p className="text-slate-300 mb-4">
                            Filename: {result.filename}
                        </p>

                        <div>
                            <h3 className="font-semibold mb-2">
                                Extracted Resume Text
                            </h3>

                            <pre className="bg-slate-950 p-4 rounded-lg
                            text-sm text-slate-300 whitespace-pre-wrap
                            break-words max-h-96 overflow-y-auto">
                                {result.extracted_text ||
                                    "No selectable text found in this PDF."}
                            </pre>
                        </div>

                        <button
                            onClick={resetUpload}
                            className="mt-6 bg-slate-700 hover:bg-slate-600
                            px-6 py-3 rounded-lg font-medium"
                        >
                            Upload Another Resume
                        </button>

                    </div>
                )}

            </div>
        </div>
    );
}
