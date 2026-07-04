"use client";

import { forwardRef } from "react";
import Image from "next/image";

interface PDFThumbnailProps {
    pageNumber: number;
    isSelected: boolean;
    isExtracted: boolean;
    isCurrent: boolean;
    onClick: () => void;
    onDragStart: (e: React.DragEvent) => void;
    onDragOver: (e: React.DragEvent) => void;
    onDragEnd: () => void;
    imageUrl?: string;
}

const PDFThumbnail = forwardRef<HTMLDivElement, PDFThumbnailProps>(
    (
        {
            pageNumber,
            isSelected,
            isExtracted,
            isCurrent,
            onClick,
            onDragStart,
            onDragOver,
            onDragEnd,
            imageUrl,
        },
        ref,
    ) => {
        return (
            <div
                ref={ref}
                draggable
                onClick={onClick}
                onDragStart={onDragStart}
                onDragOver={onDragOver}
                onDragEnd={onDragEnd}
                className={`
          relative cursor-pointer transition-all duration-200
          ${isSelected ? "ring-2 ring-blue-500 ring-offset-2" : "hover:ring-2 hover:ring-gray-300"}
          ${isExtracted ? "ring-2 ring-green-400 ring-offset-2" : ""}
          ${isCurrent ? "scale-105 shadow-sm" : ""}
        `}
            >
                <div className="bg-gray-50 rounded-lg overflow-hidden border border-gray-200 aspect-[3/4] flex flex-col items-center justify-center relative">
                    {imageUrl ? (
                        <Image
                            src={imageUrl}
                            alt={`Page ${pageNumber}`}
                            fill
                            sizes="(min-width: 768px) 20vw, (min-width: 640px) 25vw, 33vw"
                            className="object-contain pointer-events-none bg-white"
                            loader={({ src }) => src}
                            unoptimized
                        />
                    ) : (
                        <div className="p-2 flex flex-col items-center justify-center">
                            <div className="text-xs text-gray-600 font-medium">
                                Page {pageNumber}
                            </div>
                            <div className="mt-1 text-3xl">📄</div>
                        </div>
                    )}
                </div>

                {/* Status indicators */}
                {isExtracted && (
                    <div className="absolute top-1 right-1">
                        <span className="inline-block bg-green-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center shadow">
                            ✓
                        </span>
                    </div>
                )}

                {isSelected && !isExtracted && (
                    <div className="absolute top-1 right-1">
                        <span className="inline-block bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center shadow">
                            {isCurrent ? "●" : "○"}
                        </span>
                    </div>
                )}

                {/* Drag handle */}
                <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 opacity-0 hover:opacity-100 transition-opacity">
                    <svg
                        className="w-4 h-4 text-gray-400 bg-white/80 rounded px-0.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 6h16M4 12h16M4 18h16"
                        />
                    </svg>
                </div>
            </div>
        );
    },
);

PDFThumbnail.displayName = "PDFThumbnail";

export default PDFThumbnail;
