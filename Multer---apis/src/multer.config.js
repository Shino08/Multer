// import multer from 'multer';
// import path from 'path';
// import fs from 'fs';
// import { fileURLToPath } from 'url';
// import slugify from 'slugify';

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // Rutas base de almacenamiento
// const rootDir = path.resolve(__dirname, 'uploads');

// const paths = {
//   root: rootDir,
//   images: path.join(rootDir, 'images'),
//   multiImages: path.join(rootDir, 'multiple-images'),
//   pdfs: path.join(rootDir, 'pdfs'),
// };

// // Crear directorios si no existen
// Object.values(paths).forEach(dir => {
//   if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
// });

// // Mapas MIME por tipo de archivo permitido
// const MIME_GROUPS = {
//   image: new Set(['image/jpeg', 'image/png', 'image/webp']),
//   pdf: new Set(['application/pdf']),
// };

// // Detectar tipo de archivo
// function detectFileType(mimetype) {
//   if (MIME_GROUPS.image.has(mimetype)) return 'image';
//   if (MIME_GROUPS.pdf.has(mimetype)) return 'pdf';
//   return 'unknown';
// }

// // Multer storage configurado dinámicamente
// const storage = multer.diskStorage({
// destination(req, file, cb) {
//   let folder = paths.root;
//   // Usar el fieldname para decidir a qué carpeta va
//   switch (file.fieldname) {
//     case 'thumbnail':
//       folder = paths.images;
//       break;
//     case 'technical_sheet_url':
//       folder = paths.pdfs;
//       break;
//     case 'image_url':
//       folder = paths.multiImages;
//       break;
//     default:
//       // Si no es reconocido, dejar en root o puedes rechazarlo
//       folder = paths.root;
//       break;
//   }

//   cb(null, folder);
//   },
//   filename(req, file, cb) {
//     const ext = path.extname(file.originalname).toLowerCase();
//     const baseName = slugify(path.basename(file.originalname, ext), { lower: true, strict: true });
//     const uniqueName = `${baseName}${ext}`;
//     cb(null, uniqueName);
//   },
// });

// // Filtro de archivos según tipo permitido
// function fileFilter(req, file, cb) {
//   const type = detectFileType(file.mimetype);
//   if (type === 'unknown') {
//     return cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', `Tipo de archivo no permitido: ${file.mimetype}`));
//   }
//   cb(null, true);
// }

// // Configuración completa de multer
// const upload = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB máximo por archivo
// });

// // Middleware exportado que acepta cualquier cantidad y nombre de campo
// export const autoUpload = upload.fields([
//   { name: 'thumbnail', maxCount: 1 },       // Una sola imagen
//   { name: 'technical_sheet_url', maxCount: 1 }, // Un solo PDF
//   { name: 'image_url', maxCount: 10 },         // Hasta 10 imágenes múltiples
// ]);

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta base de almacenamiento
const rootDir = path.resolve(process.cwd(), 'uploads');

// Mapas MIME por tipo de archivo permitido
const MIME_GROUPS = {
  image: new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  pdf: new Set(['application/pdf']),
  document: new Set([
    'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
    'application/vnd.ms-excel', 
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ])
};

// Detectar tipo de archivo
export function detectFileType(mimetype) {
  if (MIME_GROUPS.image.has(mimetype)) return 'image';
  if (MIME_GROUPS.pdf.has(mimetype)) return 'pdf';
  if (MIME_GROUPS.document.has(mimetype)) return 'document';
  return 'unknown';
}

// Función para crear directorios dinámicos
function createDynamicDirectory(fileType) {
  const typeDir = path.join(rootDir, fileType);
  
  // Crear directorio si no existe
  if (!fs.existsSync(typeDir)) {
    fs.mkdirSync(typeDir, { recursive: true });
  }
  
  return typeDir;
}

// Multer storage configurado
const storage = multer.diskStorage({
  destination(req, file, cb) {
    // Detectar tipo de archivo y crear directorio correspondiente
    const fileType = detectFileType(file.mimetype);
    const uploadDir = createDynamicDirectory(fileType);
    
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    // Generar nombre de archivo único
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${file.fieldname}-${Date.now()}${ext}`;
    cb(null, uniqueName);
  },
});

// Filtro de archivos según tipo permitido
function fileFilter(req, file, cb) {
  const type = detectFileType(file.mimetype);
  if (type === 'unknown') {
    return cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', `Tipo de archivo no permitido: ${file.mimetype}`));
  }
  cb(null, true);
}

// Configuración completa de multer
const upload = multer({
  storage,
  fileFilter,
  limits: { 
    fileSize: 50 * 1024 * 1024, // 50 MB máximo por archivo
    files: 10 // Máximo 10 archivos a la vez
  }, 
});

// Middleware exportado para subir múltiples archivos
export const autoUpload = upload.array('files', 10);

export const uploadMiddleware = (req, res, next) => {
  autoUpload(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Error de Multer (por ejemplo, archivo demasiado grande)
      return res.status(400).json({
        message: err.message || 'Error al subir archivos'
      });
    } else if (err) {
      // Otros errores
      return res.status(500).json({
        message: err.message || 'Error interno del servidor'
      });
    }

    // Si no hay archivos, enviar error
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        message: 'Debes subir al menos un archivo' 
      });
    }

    // Mapear archivos subidos con sus rutas relativas
    req.files = req.files.map(file => ({
      ...file,
      relativePath: path.relative(process.cwd(), file.path)
    }));

    // Continuar con la solicitud
    next();
  });
};

// Función de utilidad para obtener la ruta relativa de un archivo
export function getRelativeFilePath(fullPath) {
  return path.relative(process.cwd(), fullPath);
}
