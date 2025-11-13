import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from 'path';
import { fileURLToPath } from 'url';
import productsRoutes from './routes/products.routes.js';
import productImg from "./routes/product_image.routes.js";
import filesRoutes from "./routes/files.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

// Servir archivos estáticos
    const uploadsPath = path.join(__dirname, 'uploads');
    app.use('/uploads', express.static(uploadsPath));

app.use(cors());
app.use(morgan("dev"));
app.use(express.static(path.join(__dirname, "uploads")))

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/', productsRoutes);
app.use('/api/product-img', productImg);
app.use('/api/files', filesRoutes); 

app.get("/", (req, res) => {
  res.send("¡Bienvenido a la API!");
});

export default app;