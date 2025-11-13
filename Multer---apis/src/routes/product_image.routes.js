import { Router } from "express";
import { createProductImages, deleteProductImages, getAllProductImages, getImagesByProductId, updateProductImage } from "../controllers/product_image.controller.js";
// import { autoUpload } from "../multer.config.js";

const router = Router();

router.get('/', getAllProductImages);
router.get('/:product_id', getImagesByProductId);
// router.post('/', autoUpload, createProductImages);
router.put('/:id', updateProductImage);
router.delete('/:id', deleteProductImages);

export default router;