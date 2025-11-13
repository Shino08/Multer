import multer from "multer";
import path from "path";
import fs from "fs";

// Configuración básica de Multer para PDFs
const createPdfUploader = (uploadPath = 'uploads/') => {
  // Crear directorio si no existe
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
    console.log(`Directorio ${uploadPath} creado`);
  }

  // Configuración de almacenamiento
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const name = path.basename(file.originalname, ext);
      const filename = `${name}-${Date.now()}${ext}`;
      cb(null, filename);
    }
  });

  // Middleware de Multer configurado
  return multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const mime = file.mimetype;
      
      if (ext !== '.pdf' || mime !== 'application/pdf') {
        console.error(`Archivo rechazado: ${file.originalname} (${mime})`);
        return cb(new Error('Solo se permiten archivos PDF'));
      }
      
      cb(null, true);
    },
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB máximo
      files: 1 // Solo 1 archivo
    }
  }).single('pdfFile');
};

// Middleware para manejar la subida
const pdfUploadMiddleware = (uploadPath) => {
  const upload = createPdfUploader(uploadPath);

  return (req, res, next) => {
    upload(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'El archivo es demasiado grande (máx. 10MB)' });
          }
          if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({ error: 'Solo puedes subir un archivo a la vez' });
          }
        }
        return res.status(400).json({ error: err.message });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'No se seleccionó ningún archivo' });
      }

      // Adjuntar información del archivo al request para el siguiente middleware
      req.fileData = {
        filename: req.file.filename,
        path: req.file.path,
        size: req.file.size
      };

      next();
    });
  };
};

export default pdfUploadMiddleware;