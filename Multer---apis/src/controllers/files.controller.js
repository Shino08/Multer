import pool from "../db.js";
import { detectFileType } from "../multer.config.js";

export const createFiles = async (req, res) => {
    try {
        // Obtener los archivos subidos
        const files = req.files ?? [];

        // ❌ Validar que al menos un archivo se haya subido
        if (!files.length) {
            return res.status(400).json({ message: 'Debes subir al menos un archivo' });
        }

        // 🌐 Construir los valores para la base de datos
        const values = files.map(file => [
            file.originalname,  // nombre_archivo
            file.relativePath,          // ruta_archivo 
            detectFileType(file.mimetype),  // tipo_archivo
        ]);

        // 💾 Insertar múltiples archivos en la tabla archivos
        const [result] = await pool.query(
            `INSERT INTO archivos (nombre_archivo, ruta_archivo, tipo_archivo) VALUES ?`,
            [values]
        );

        // ✅ Respuesta exitosa
        res.status(201).json({
            message: `${result.affectedRows} archivo(s) guardados correctamente.`,
            files: values.map(v => ({
                nombre: v[0],
                tipo: v[2]
            }))
        });

    } catch (error) {
        console.error('Error al subir archivos:', error);
        res.status(500).json({ message: 'Error interno al subir archivos' });
    }
}; 
