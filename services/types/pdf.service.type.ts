export interface UploadPdfResponse {
    pdfId: string;
    name: string;
    totalPages: number;
}

export interface ExtractPdfResponse {
    downloadUrl: string;
}