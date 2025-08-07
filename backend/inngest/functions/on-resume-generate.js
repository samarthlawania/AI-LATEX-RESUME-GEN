import { NonRetriableError } from 'inngest';
import { User } from '../../models/user.model.js';
import { analyzeResume } from '../../utils/ai.util.js';
import { inngest } from '../client.js';
import { Resume } from '../../models/resume.model.js';
import extractPdfText from '../../utils/extractPdf.util.js';
import generatePdfFromLatex from '../../utils/latex.util.js';
import path from 'path';
import { uploadOnCloudinary } from '../../utils/cloudinary.util.js';

export const onTicketCreate = inngest.createFunction(
    { id: 'on-resume-generate', retries: 2 },
    { event: 'resume/generate' },
    async ({ event, step }) => {
            const { resumeId } = event.data
            if (!resumeId) {
                throw new NonRetriableError("Resume ID is required");
            }
        try {

            // Fetch the resume details from the database
            const resume = await step.run("fetch-resume", async () => {
                const resumeObject = await Resume.findById(resumeId);
                if (!resumeObject) {
                    throw new NonRetriableError(`Resume with ID ${resumeId} not found`);
                }
                return resumeObject;
            });

            await step.run("update-resume-status", async () => {
                await Resume.findByIdAndUpdate(resumeId, { status: 'IN_PROGRESS' });
            })

            const extractedData = await step.run("extract-resume-data", async () => {
                // Extract relevant data from the resume
                const extractedData = await extractPdfText(resume.uploadedResume);
                return extractedData || '';
            });

            const aiResponse = await analyzeResume(resume, extractedData);
                            console.log("aiResponse", aiResponse);

            // const aiResponse = await step.run("ai-processing", async () => {
            //     if (!aiResponse) {
            //         throw new NonRetriableError("Failed to analyze resume with AI");
            //     }
            //     return aiResponse;
            // });


            // Generate PDF from LaTeX code
            const pdfPath = await step.run("generate-pdf", async () => {
                const { latexCode } = aiResponse;
                const outputPath = path.join('public', 'generated', `${resumeId}.pdf`);
                return await generatePdfFromLatex(latexCode, outputPath);
            });

            await step.run("upload-resume-to-cloudinary", async () => {
                const pdfUrl = await uploadOnCloudinary(pdfPath);
                console.log("pdfUrl"+pdfUrl.url)
                await Resume.findByIdAndUpdate(resumeId, {
                    status: 'GENERATED',
                    generatedPdfLink: pdfUrl.url
                });
            });


            return { success: true, resumeId };
        } catch (error) {
            console.error('Error in onResumeGenerate function:', error);
            // Update resume status to failed
            await Resume.findByIdAndUpdate(resumeId, { status: 'FAILED' });
            return { success: false, error: error.message };
        }
    }
);
