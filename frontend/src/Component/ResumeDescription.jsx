import React, { useState, useEffect } from "react";

const ResumeDescription = () => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState("");
    const [resumeData, setResumeData] = useState(null); // For AI result
    const [jobDescription, setJobDescription] = useState("");
    const [skills, setSkills] = useState("");

    const handleUpload = async () => {
        if (!file) return alert("Please select a file");

        const formData = new FormData();
        formData.append("resume", file);
        formData.append("jobDescription", jobDescription);
        formData.append("userDescription", skills);

        const json = {
            jobDescription: jobDescription,
            skills: skills
        }


        setUploading(true);
        setMessage("");
        setResumeData(null);

        try {
            const res = await fetch(`https://dev.imagepro.tech/api/resume/generate`, {
                method: "POST",
                body: formData,
            });

            const data = await res.json();
            if (res.ok) {
                setMessage(data.message || "✅ Resume uploaded successfully!");
                setResumeData(data); // Save entire response
            } else {
                setMessage("❌ Upload failed.");
            }
        } catch (error) {
            console.error(error);
            setMessage("❌ Server error.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center bg-gradient-to-br from-slate-900 to-black text-white px-4 py-8">
            <h1 className="text-4xl font-bold mb-4 text-center">RESUME ATS SCORE ENHANCER</h1>
            <p className="text-lg text-gray-300 mb-8 text-center">
                Upload your resume and let AI analyze your skills!
            </p>

            <div className="flex flex-col gap-[35px] justify-center items-center bg-slate-800 p-6 rounded-xl shadow-lg w-full max-w-7xl text-center">
                <div className="flex">
                    <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => { setFile(e.target.files[0]); }}
                        className="mb-4 w-full text-white"
                    />
                </div>

                <textarea
                    placeholder="Enter the job description..."
                    className="w-full p-2 rounded-md border text-black border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={6}
                    onChange={(e)=>setJobDescription(e.target.value)}
                />

                <input
                    type="text"
                    placeholder="Enter your skills (comma-separated)"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full p-2 rounded-md border text-black border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <div>
                    <button
                        onClick={handleUpload}
                        disabled={uploading}
                        className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-medium transition w-full"
                    >
                        {uploading ? "Uploading..." : "Upload Resume"}
                    </button>
                </div>

                {message && <p className="mt-4">{message}</p>}
            </div>


        </div>
    );
};

export default ResumeDescription;