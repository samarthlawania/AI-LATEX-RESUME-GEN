import latex from 'node-latex';
import fs from 'fs/promises';
import path from 'path';

/**
 * Generates a PDF from a LaTeX code string and saves it to a file.
 * This function requires a TeX distribution (like TeX Live) to be installed
 * on the system where this code is executed.
 *
 * @param {string} latexCode The LaTeX content to be compiled into a PDF.
 * @param {string} outputPath The full path, including the filename (e.g., 'path/to/my-document.pdf'), where the PDF should be saved.
 * @returns {Promise<string>} The path of the successfully generated PDF file.
 */
const generatePdfFromLatex = async (latexCode, outputPath) => {
    try {
        // Create a readable stream from the LaTeX code string
        const input = latexCode;

        // Ensure the output directory exists
        const outputDirectory = path.dirname(outputPath);
        await fs.mkdir(outputDirectory, { recursive: true });

        // Create a writable stream for the output PDF file
        const pdfStream = await fs.open(outputPath, 'w');

        // Compile the LaTeX code and pipe the resulting PDF data to the file
        const pdfCompiler = latex(input);
        
        await new Promise((resolve, reject) => {
            pdfCompiler.pipe(pdfStream.createWriteStream())
                .on('finish', resolve)
                .on('error', (err) => {
                    console.error('Error during LaTeX compilation:', err);
                    reject(err);
                });
        });

        console.log(`Successfully generated PDF to: ${outputPath}`);
        return outputPath;
    } catch (error) {
        console.error('An error occurred during PDF generation:', error);
        throw error;
    }
};

export default generatePdfFromLatex;
