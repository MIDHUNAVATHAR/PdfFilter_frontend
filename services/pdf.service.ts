import { api } from "./api";

export interface UploadPdfResponse {
    pdfId: string;
    name: string;
    totalPages: number;
}

export interface ExtractPdfResponse {
    downloadUrl: string;
}

export class PdfService {
    static async uploadPdf(file: File): Promise<UploadPdfResponse> {
        const formData = new FormData();
        formData.append("file", file);

        const response = await api.post<{
            status: string;
            message: string;
            data: UploadPdfResponse;
        }>("/pdf/upload", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data.data;
    }

    static async extractPdf(
        pdfId: string,
        pages: number[],
    ): Promise<ExtractPdfResponse> {
        const response = await api.post<{
            status: string;
            message: string;
            data: ExtractPdfResponse;
        }>("/pdf/extract", { pdfId, pages });
        return response.data.data;
    }

    static getPageImageUrl(pdfId: string, pageNumber: number): string {
        const baseUrl =
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        return `${baseUrl}/pdf/page/${pdfId}/${pageNumber}`;
    }

    static getDownloadUrl(downloadPath: string): string {
        const baseUrl =
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        return `${baseUrl}${downloadPath}`;
    }
}
