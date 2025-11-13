import { Router } from 'express'
import { getProducts, createProducts, putProduct,deleteProduct, getProductById } from "../controllers/products.controller.js";
// import { autoUpload } from '../multer.config.js';

const router = Router()

router.get('/products', getProducts);
router.get('/products/:id', getProductById);
// router.post('/products', autoUpload, createProducts)
// router.put('/products/:id', autoUpload, putProduct)
router.delete('/products/:id', deleteProduct)

export default router;