import { Router } from "express";
import { createFiles } from "../controllers/files.controller.js";
import { uploadMiddleware } from "../multer.config.js";

const router = Router();

router.post('/', uploadMiddleware, createFiles);

export default router;