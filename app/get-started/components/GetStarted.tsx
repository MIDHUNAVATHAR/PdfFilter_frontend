"use client";

import { useState } from "react";
import PDFUploader from "./PDFUploaded";
import PDFViewer from "./PDFViewer";
import ExtractButton from "./ExtractButton";
import DownloadButton from "./DownloadButton";
import { PDFFile, ExtractedPage } from "../types/pdf";
import { PdfService } from "@/services/pdf.service";

export default function GetStarted() {
    const [pdfFile, setPdfFile] = useState<PDFFile | null>(null);
    const [selectedPages, setSelectedPages] = useState<number[]>([]);
    const [orderedPages, setOrderedPages] = useState<number[]>([]);
    const [extractedPages, setExtractedPages] = useState<ExtractedPage[]>([]);
    const [isExtracting, setIsExtracting] = useState(false);
    const [isDownloadReady, setIsDownloadReady] = useState(false);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileUpload = (file: PDFFile) => {
        setPdfFile(file);
        const pages = Array.from({ length: file.totalPages }, (_, i) => i + 1);
        setOrderedPages(pages);
        setSelectedPages(pages);
        setExtractedPages([]);
        setIsDownloadReady(false);
        setDownloadUrl(null);
        setError(null);
    };

    const handlePageSelect = (pageNumbers: number[]) => {
        setSelectedPages(pageNumbers);
    };

    const handlePageReorder = (reorderedPages: number[]) => {
        setOrderedPages(reorderedPages);
    };

    const handleExtract = async () => {
        if (!pdfFile || selectedPages.length === 0) return;

        setIsExtracting(true);
        setError(null);
        setIsDownloadReady(false);

        // Get selected pages in their correct order as defined by orderedPages
        const pagesToExtractInOrder = orderedPages.filter((p) =>
            selectedPages.includes(p),
        );

        try {
            const data = await PdfService.extractPdf(
                pdfFile.id,
                pagesToExtractInOrder,
            );
            setDownloadUrl(data.downloadUrl);
            setIsDownloadReady(true);

            // Populate extractedPages to show extraction success checkmarks
            const extracted: ExtractedPage[] = pagesToExtractInOrder.map(
                (pageNum, idx) => ({
                    pageNumber: pageNum,
                    content: `Extracted page ${pageNum}`,
                    thumbnail: PdfService.getPageImageUrl(pdfFile.id, pageNum),
                    order: idx,
                }),
            );
            setExtractedPages(extracted);
        } catch (err: unknown) {
            console.error("Extraction failed:", err);
            setError("Failed to extract pages. Please try again.");
        } finally {
            setIsExtracting(false);
        }
    };

    const handleDownload = () => {
        if (!downloadUrl) return;
        const fullUrl = PdfService.getDownloadUrl(downloadUrl);
        window.open(fullUrl, "_blank");
    };

    return (
        <div className="w-full max-w-7xl mx-auto px-4 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Panel - Upload & Controls */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                        <h3 className="font-semibold text-gray-900 mb-3">
                            Upload Document
                        </h3>
                        <PDFUploader onFileUpload={handleFileUpload} />
                    </div>

                    {pdfFile && (
                        <>
                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
                                <h3 className="font-semibold text-gray-900 mb-2">
                                    Document Info
                                </h3>
                                <p className="text-sm text-gray-700 font-medium truncate">
                                    {pdfFile.name}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Total Pages: {pdfFile.totalPages} | Selected
                                    Pages: {selectedPages.length}
                                </p>
                            </div>

                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 space-y-3">
                                <h3 className="font-semibold text-gray-900">
                                    Actions
                                </h3>
                                <ExtractButton
                                    onClick={handleExtract}
                                    isLoading={isExtracting}
                                    disabled={
                                        !pdfFile || selectedPages.length === 0
                                    }
                                />

                                <DownloadButton
                                    onClick={handleDownload}
                                    enabled={isDownloadReady}
                                />

                                {error && (
                                    <p className="text-xs text-red-600 font-medium text-center bg-red-50 border border-red-200 py-2 px-3 rounded">
                                        {error}
                                    </p>
                                )}
                            </div>
                        </>
                    )}
                </div>

                {/* Right Panel - PDF Viewer */}
                <div className="lg:col-span-2">
                    {pdfFile ? (
                        <PDFViewer
                            pdfFile={pdfFile}
                            selectedPages={selectedPages}
                            orderedPages={orderedPages}
                            onPageSelect={handlePageSelect}
                            onPageReorder={handlePageReorder}
                            extractedPages={extractedPages}
                        />
                    ) : (
                        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-12 text-center h-full flex flex-col items-center justify-center min-h-[300px]">
                            <svg
                                className="w-16 h-16 text-gray-300 mb-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                            <p className="text-gray-500 font-semibold text-lg">
                                Upload a PDF file to get started
                            </p>
                            <p className="text-gray-400 text-sm mt-1 max-w-xs mx-auto">
                                You will be able to preview, select, and reorder
                                its pages.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
