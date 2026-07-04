"use client";

import { useRef, useState } from "react";
import { PDFFile } from "../types/pdf";
import { PdfService } from "@/services/pdf.service";

interface PDFUploaderProps {
    onFileUpload: (file: PDFFile) => void;
}

export default function PDFUploader({ onFileUpload }: PDFUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [fileName, setFileName] = useState<string>("");
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type === "application/pdf") {
            await processFile(file);
        }
    };

    const processFile = async (file: File) => {
        setIsUploading(true);
        setError(null);
        setFileName(file.name);

        try {
            const data = await PdfService.uploadPdf(file);
            onFileUpload({
                id: data.pdfId,
                name: data.name,
                file: file,
                totalPages: data.totalPages,
            });
        } catch (err: unknown) {
            console.error("Upload error:", err);
            setError("Failed to upload and process PDF file. Please try again.");
            setFileName("");
        } finally {
            setIsUploading(false);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        if (isUploading) return;
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (isUploading) return;

        const file = e.dataTransfer.files[0];
        if (file && file.type === "application/pdf") {
            processFile(file);
        }
    };

    const handleClick = () => {
        if (isUploading) return;
        fileInputRef.current?.click();
    };

    return (
        <div
            className={`
        border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
        transition-colors duration-200
        ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"}
        ${fileName ? "bg-green-50 border-green-400" : "bg-white"}
        ${error ? "bg-red-50 border-red-300 hover:border-red-400" : ""}
      `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleClick}
        >
            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                disabled={isUploading}
                className="hidden"
            />

            {isUploading ? (
                <div className="py-4 flex flex-col items-center justify-center">
                    <svg
                        className="animate-spin h-10 w-10 text-blue-600 mb-3"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                    >
                        <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                        ></circle>
                        <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                    </svg>
                    <p className="text-sm font-medium text-gray-700">
                        Uploading and extracting pages...
                    </p>
                </div>
            ) : fileName ? (
                <div>
                    <svg
                        className="w-12 h-12 text-green-500 mx-auto mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                    <p className="text-sm font-medium text-gray-700">
                        {fileName}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        Click or drag to replace
                    </p>
                </div>
            ) : (
                <div>
                    <svg
                        className="w-12 h-12 text-gray-400 mx-auto mb-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                    </svg>
                    <p className="text-sm font-medium text-gray-700">
                        Upload PDF
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        Drag & drop or click to browse
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                        Only PDF files accepted
                    </p>
                    {error && (
                        <p className="text-xs text-red-600 font-medium mt-3 bg-red-100/50 py-1.5 px-3 rounded border border-red-200">
                            {error}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
