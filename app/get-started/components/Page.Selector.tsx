"use client";

interface PageSelectorProps {
    totalPages: number;
    selectedPages: number[];
    onSelectAll: () => void;
    onClearAll: () => void;
    onTogglePage: (pageNumber: number) => void;
}

export default function PageSelector({
    totalPages,
    selectedPages,
    onSelectAll,
    onClearAll,
    onTogglePage,
}: PageSelectorProps) {
    return (
        <div className="bg-white rounded-lg shadow p-4">
            <div className="flex justify-between items-center mb-3">
                <span className="font-medium text-gray-700">
                    Select Pages ({selectedPages.length}/{totalPages})
                </span>
                <div className="space-x-2">
                    <button
                        onClick={onSelectAll}
                        className="text-xs text-blue-600 hover:text-blue-800"
                    >
                        Select All
                    </button>
                    <button
                        onClick={onClearAll}
                        className="text-xs text-red-600 hover:text-red-800"
                    >
                        Clear
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pageNum) => (
                        <button
                            key={pageNum}
                            onClick={() => onTogglePage(pageNum)}
                            className={`
              w-10 h-10 rounded-lg text-sm font-medium transition-colors
              ${
                  selectedPages.includes(pageNum)
                      ? "bg-blue-500 text-white hover:bg-blue-600"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }
            `}
                        >
                            {pageNum}
                        </button>
                    ),
                )}
            </div>
        </div>
    );
}
