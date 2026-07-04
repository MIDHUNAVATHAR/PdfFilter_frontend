export interface PDFFile {
    id: string;
    name: string;
    file: File;
    totalPages: number;
}

export interface ExtractedPage {
    pageNumber: number;
    content: string;
    thumbnail: string;
    order: number;
}

export interface PDFMetadata {
    author?: string;
    title?: string;
    subject?: string;
    keywords?: string[];
    creationDate?: Date;
    modificationDate?: Date;
}
