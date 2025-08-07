import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs/promises';
import { configDotenv } from 'dotenv';
// Load environment variables from .env file
configDotenv();

// Configure Cloudinary using environment variables
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * A safe and asynchronous way to remove a file.
 * It checks if the file exists before attempting to delete it.
 * This function prevents crashes if the file has already been deleted
 * or was never created.
 *
 * @param {string} filePath The path to the file to be removed.
 */
const safeUnlink = async (filePath) => {
    try {
        // Check if the file exists using fs.promises.access
        await fs.access(filePath);
        
        // If it exists, proceed with deletion
        await fs.unlink(filePath);
        console.log(`Successfully removed file at: ${filePath}`);
    } catch (error) {
        // If the file doesn't exist (ENOENT), log a message and do nothing.
        // For other errors, re-throw the error.
        if (error.code === 'ENOENT') {
            console.warn(`File not found at: ${filePath}. No action taken.`);
        } else {
            console.error(`An error occurred while removing the file at ${filePath}:`, error);
            throw error; 
        }
    }
};

/**
 * Uploads a file to Cloudinary and then safely removes the local file.
 *
 * @param {string} localFilePath The path to the local file to be uploaded.
 * @returns {Promise<object | null>} The Cloudinary response object or null if the upload failed.
 */
const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) {
            console.error("No local file path provided.");
            return null;
        }

        const response = await cloudinary.uploader.upload(localFilePath, {
            folder: "resume-generator",
            use_filename: true,
            unique_filename: false,
            resource_type: "raw",
        });

        console.log("File uploaded successfully to Cloudinary:", response);
        console.log("URL:", response);
        await safeUnlink(localFilePath);

        return response;
    } catch (error) {
        console.error("Cloudinary upload operation failed:", error);
        
        await safeUnlink(localFilePath);
        
        return null;
    }
};

export { uploadOnCloudinary };
