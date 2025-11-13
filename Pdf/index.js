import  express  from "express";
import  pdfUpload  from "./middleware/pdfUploadMiddleware.js";
const app = express();

// Usar el middleware en una ruta específica
app.post('/upload', pdfUpload('uploads/'), (req, res) => {
  // Acceder a los datos del archivo subido a través de req.fileData
  res.json({
    message: 'Archivo subido correctamente',
    filename: req.fileData.filename,
    size: `${(req.fileData.size / 1024 / 1024).toFixed(2)} MB`,
    downloadUrl: `/download/${req.fileData.filename}`
  });
});

// Ruta para descargar (igual que antes)
app.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, 'uploads', filename);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'Archivo no encontrado' });
  }

  if (!filename.toLowerCase().endsWith('.pdf')) {
    return res.status(400).json({ error: 'Tipo de archivo no permitido' });
  }

  res.download(filepath);
});

// Middleware para errores
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(3000, () =>{
    console.log('Servidor ejecutandose en el puerto 3000');
    
})