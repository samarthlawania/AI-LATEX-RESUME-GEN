import mongoose, { Schema } from 'mongoose';

const resumeSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['UPLOADED', 'IN_PROGRESS', 'GENERATED', 'FAILED'],
        default: 'UPLOADED',
    },
    generatedPdfLink: {
        type: String
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    templateId: {
        type: String,
        required: true,
    },
    jobDescription: {
        type: String,
        required: true,
    },
    uploadedResume: {
        type: String,
    },
    userDescription: {
        type: String,
    },

}, { timestamps: true });

export const Resume = mongoose.model('Resume', resumeSchema);