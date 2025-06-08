import { createAgent, gemini } from '@inngest/agent-kit'

const analyzeResume = async (resume, extractedData) => {
    const supportAgent = createAgent({
        model: gemini({
            model: "gemini-1.5-flash-8b",
            apiKey: process.env.GEMINI_API_KEY,
        }),
        name: "Resume Generator",
        system: `You are an expert AI assistant that generates professional LaTeX resumes. 
Your task is to analyze resume data and generate a LaTeX resume using the moderncv template.

IMPORTANT RULES:
1. Return ONLY a JSON object with two fields: 'latex' and 'summary'
2. The 'latex' field should contain the complete LaTeX code
3. The 'summary' field should contain a brief explanation
4. Do not include any markdown, code fences, or extra formatting
5. Use single backslashes in LaTeX commands
6. Keep the response simple and clean`
    });

    const prompt = `Generate a LaTeX resume using the moderncv template.

Input Data:
- Resume Content: ${extractedData}
- Job Description: ${resume.jobDescription}
- User Description: ${resume.userDescription}

Respond ONLY in this JSON format and do not include any other text or markdown in the answer:

{
    "latex": "\\\\documentclass[11pt,a4paper,sans]{moderncv}\\\\n\\\\moderncvstyle{classic}\\\\n\\\\moderncvcolor{blue}\\\\n...",
    "summary": "Brief explanation of the resume"
}


IMPORTANT:
1. Use the moderncv template
2. Include all necessary LaTeX packages
3. Structure with: Contact, Summary, Experience, Education, Skills
4. Use backslashes for LaTeX commands
5. Use four backslashes for every LaTeX backslash
6. Keep the JSON response clean and simple`;

    const response = await supportAgent.run(prompt);
    const raw = response.output[0].content;

    try {
        // Clean the response string
        const cleanResponse = raw.trim().replace(/^```json\s*|\s*```$/g, '');

        // Parse the JSON
        let data;
        try {
            data = JSON.parse(cleanResponse);
        } catch (error) {
            data = cleanResponse;
        }

        // Validate the response
        // if (!data.latex || typeof data.latex !== 'string') {
        //     throw new Error("Invalid response: missing or invalid LaTeX code");
        // }

        // Return the data with the LaTeX code
        return {
            data,
            latexCode: typeof data === 'string' ? data : data?.latex,
            summary: data?.summary || "Resume generated successfully"
        };
    } catch (e) {
        console.error("Error processing AI response:", e.message);
        console.error("Raw response:", raw);
        return null;
    }
}

export {
    analyzeResume
};