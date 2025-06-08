import { Resume } from '../models/resume.model.js';
import { inngest } from "../inngest/client.js";

const generateResume = async (req, res) => {
    try {
        // Simulate resume generation logic
        const { jobDescription, userDescription } = req.body;
        const resumeLocalPath = req.file ? req.file.path : null;
        if (!jobDescription || !userDescription || !resumeLocalPath) {
            return res.status(400).json({ error: 'Job Description and User Description or resume is Required' });
        }

        const resume = await Resume.create({
            name: req.file.originalname,
            status: 'UPLOADED',
            generatedPdfLink: '', // This will be updated after PDF generation
            userId: '6845672c785c3e737048b8e9', // Assuming req.user is populated with the authenticated user's info
            templateId: req.body.templateId || 'default-template', // Default template if not provided
            jobDescription,
            uploadedResume: resumeLocalPath,
            userDescription,
        });

        await inngest.send({
            name: 'resume/generate',
            data: {
                resumeId: resume._id.toString(),
                name: resume.name,
                templateId: resume.templateId,
                jobDescription,
                userDescription
            },
        });



        return res.status(200).json({ message: 'Resume Generation is in progress', resume });
    }
    catch (error) {
        console.error('Error generating resume:', error);
        return res.status(500).json({ error: 'An error occurred while generating the resume.' });
    }
}


export {
    generateResume,
}