import { Generator } from 'latex.js';
import fs from 'fs/promises';
import path from 'path';

const generatePdfFromLatex = async (latexCode, outputPath) => {
    try {
        // Create a new LaTeX generator instance
        const generator = new Generator();

        // Generate PDF from LaTeX code
        const pdf = await generator.createPdf(latexCode);

        // Ensure the directory exists
        await fs.mkdir(path.dirname(outputPath), { recursive: true });

        // Write the PDF to file
        await fs.writeFile(outputPath, pdf);

        return outputPath;
    } catch (error) {
        console.error('Error generating PDF from LaTeX:', error);
        throw error;
    }
};

export default generatePdfFromLatex; 