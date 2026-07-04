"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import PDFThumbnail from "./PDFThumbnail";
import { PDFFile, ExtractedPage } from "../types/pdf";
import { PdfService } from "@/services/pdf.service";

interface PDFViewerProps {
    pdfFile: PDFFile;
    selectedPages: number[];
    orderedPages: number[];
    onPageSelect: (pageNumbers: number[]) => void;
    onPageReorder: (reorderedPages: number[]) => void;
    extractedPages: ExtractedPage[];
}

export default function PDFViewer({
    pdfFile,
    selectedPages,
    orderedPages,
    onPageSelect,
    onPageReorder,
    extractedPages,
}: PDFViewerProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const thumbnailRefs = useRef<(HTMLDivElement | null)[]>([]);

    const handlePageClick = (pageNumber: number) => {
        setCurrentPage(pageNumber);

        // Toggle selection
        const newSelection = selectedPages.includes(pageNumber)
            ? selectedPages.filter((p) => p !== pageNumber)
            : [...selectedPages, pageNumber].sort((a, b) => a - b);

        onPageSelect(newSelection);
    };

    const handleDragStart = (e: React.DragEvent, index: number) => {
        setDragIndex(index);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (dragIndex === null || dragIndex === index) return;

        // Reorder pages based on current orderedPages array
        const reordered = [...orderedPages];
        const [draggedItem] = reordered.splice(dragIndex, 1);
        reordered.splice(index, 0, draggedItem);
        onPageReorder(reordered);
        setDragIndex(index);
    };

    const handleDragEnd = () => {
        setDragIndex(null);
    };

    const isExtracted = (pageNumber: number) => {
        return extractedPages.some((p) => p.pageNumber === pageNumber);
    };

    const previewImageUrl = PdfService.getPageImageUrl(pdfFile.id, currentPage);

    return (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm h-full flex flex-col">
            {/* Thumbnail Grid */}
            <div className="p-4 border-b border-gray-200">
                <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">Pages</h3>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => onPageSelect([...orderedPages])}
                                className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
                            >
                                Select All
                            </button>
                            <span className="text-gray-300 text-xs">|</span>
                            <button
                                type="button"
                                onClick={() => onPageSelect([])}
                                className="text-xs text-red-600 hover:text-red-800 font-semibold"
                            >
                                Clear All
                            </button>
                        </div>
                    </div>
                    <span className="text-sm text-gray-500 font-medium">
                        {selectedPages.length} of {pdfFile.totalPages} selected
                    </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 max-h-[300px] overflow-y-auto p-1 bg-gray-50 rounded-lg border border-gray-100">
                    {orderedPages.map((pageNum, index) => (
                        <PDFThumbnail
                            key={pageNum}
                            pageNumber={pageNum}
                            isSelected={selectedPages.includes(pageNum)}
                            isExtracted={isExtracted(pageNum)}
                            isCurrent={currentPage === pageNum}
                            onClick={() => handlePageClick(pageNum)}
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDragEnd={handleDragEnd}
                            imageUrl={PdfService.getPageImageUrl(
                                pdfFile.id,
                                pageNum,
                            )}
                            ref={(el) => {
                                thumbnailRefs.current[index] = el;
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Page Preview */}
            <div className="p-4 flex-1 flex flex-col min-h-[400px]">
                <h3 className="font-semibold text-gray-900 mb-3">
                    Page Preview
                </h3>
                <div className="bg-gray-100 rounded-lg p-6 flex-1 flex items-center justify-center border border-gray-200/55 min-h-[350px]">
                    <div className="text-center w-full h-full flex flex-col items-center justify-center">
                        {previewImageUrl ? (
                            <div className="relative group h-[450px] w-full max-w-full">
                                <Image
                                    src={previewImageUrl}
                                    alt={`Page ${currentPage} Preview`}
                                    fill
                                    sizes="(min-width: 768px) 50vw, 90vw"
                                    className="object-contain drop-shadow-md rounded border border-gray-200 bg-white"
                                    loader={({ src }) => src}
                                    unoptimized
                                />
                                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black/60 text-white text-xs px-2 py-1 rounded font-medium">
                                    Page {currentPage}
                                </div>
                            </div>
                        ) : (
                            <>
                                <p className="text-gray-500 mb-2">
                                    Preview Page {currentPage}
                                </p>
                                {isExtracted(currentPage) && (
                                    <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded font-medium">
                                        ✓ Extracted
                                    </span>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
