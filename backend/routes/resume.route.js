
import express from 'express';
import { generateResume } from '../controllers/resume.controller.js';
const router = express.Router();
import { upload } from '../middlewares/multer.middleware.js';

router.post('/generate', upload.single('resume'), generateResume);

export default router;