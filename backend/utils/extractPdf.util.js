import PDFParser from 'pdf2json';
import fs from 'fs/promises';

const extractPdfText = async (filePath) => {
    try {
        // Read the PDF file
        const dataBuffer = await fs.readFile(filePath);

        // Create a new PDFParser instance
        const pdfParser = new PDFParser();

        // Parse the PDF buffer
        const pdfData = await new Promise((resolve, reject) => {
            pdfParser.on('pdfParser_dataReady', (pdfData) => {
                resolve(pdfData);
            });

            pdfParser.on('pdfParser_dataError', (error) => {
                reject(error);
            });

            pdfParser.parseBuffer(dataBuffer);
        });

        // Extract text from all pages
        const text = pdfData.Pages.map(page =>
            page.Texts.map(text =>
                decodeURIComponent(text.R[0].T)
            ).join(' ')
        ).join('\n');

        return text;
    } catch (error) {
        console.error("Error extracting text from PDF:", error);
        return null;
    }
}

export default extractPdfText;