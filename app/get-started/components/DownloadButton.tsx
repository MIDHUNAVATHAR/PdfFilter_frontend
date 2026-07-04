"use client";

interface DownloadButtonProps {
    onClick: () => void;
    enabled: boolean;
}

export default function DownloadButton({
    onClick,
    enabled,
}: DownloadButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={!enabled}
            className={`
        w-full py-3 px-4 rounded-lg font-medium text-white
        transition-colors duration-200
        ${
            enabled
                ? "bg-green-600 hover:bg-green-700"
                : "bg-gray-300 cursor-not-allowed"
        }
      `}
        >
            {enabled ? (
                <span className="flex items-center justify-center">
                    <svg
                        className="w-5 h-5 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        />
                    </svg>
                    Download Extracted Pages
                </span>
            ) : (
                "Extract pages to download"
            )}
        </button>
    );
}
