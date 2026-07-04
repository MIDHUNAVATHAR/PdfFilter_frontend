import { api } from "./api";
import { API_ROUTES } from "@/constants/route.constants";
import type { API_RESPONSE } from "./types/common.types";
import type { UploadPdfResponse,ExtractPdfResponse,} from "./types/pdf.service.type";



export const PdfService = {
  async uploadPdf(file: File): Promise<UploadPdfResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post<API_RESPONSE<UploadPdfResponse>>(
      API_ROUTES.PDF.UPLOAD,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data.data;
  },

  async extractPdf(pdfId: string, pages: number[]): Promise<ExtractPdfResponse> {
    const response = await api.post<API_RESPONSE<ExtractPdfResponse>>(
      API_ROUTES.PDF.EXTRACT,
      { pdfId, pages }
    );

     return response.data.data;
  },

  getPageImageUrl(pdfId: string, pageNumber: number): string {
    return  API_ROUTES.PDF.getPageImageUrl(pdfId, pageNumber);
  },


  getDownloadUrl(downloadPath: string): string {
    return API_ROUTES.PDF.getDownloadUrl(downloadPath);
  },
};