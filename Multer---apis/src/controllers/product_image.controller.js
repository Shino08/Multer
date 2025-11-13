import pool from "../db.js";

export const getAllProductImages = async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * FROM product_images`);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No hay imágenes registradas' });
    }

    res.json(rows);
  } catch (error) {
    console.error('Error al obtener todas las imágenes:', error);
    res.status(500).json({ message: 'Error al obtener imágenes' });
  }
};

export const getImagesByProductId = async (req, res) => {
  try {
    const { product_id } = req.params;
    console.log('product_id recibido:', product_id);

    const [rows] = await pool.query(
      `SELECT id, image_url FROM product_images WHERE product_id = ?`,
      [product_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No se encontraron imágenes para este producto' });
    }

    // const images = rows.map(row => ({
    //   id: row.id,
    //   url: `http://localhost:3000/uploads/multiple-images/${row.image_url}`
    // }));

    res.json({
      images: rows.map(row => ({
        id: row.id,
        url: row.image_url
      }))
    });


  } catch (error) {
    console.error('Error al obtener imágenes:', error);
    res.status(500).json({ message: 'Error al obtener imágenes del producto' });
  }
};

export const createProductImages = async (req, res) => {
  try {
    const { product_id, created_by } = req.body;

    // 🔍 Obtener las imágenes múltiples desde el campo 'images'
    const images = req.files?.image_url ?? [];

    // ❌ Validar que al menos una imagen se haya subido
    if (!images.length) {
      return res.status(400).json({ message: 'Debes subir al menos una imagen' });
    }

    // ❌ Validar que todos los archivos sean imágenes
    const invalid = images.filter(f => !f.mimetype.startsWith('image/'));
    if (invalid.length > 0) {
      return res.status(400).json({
        message: 'Solo se permiten archivos de imagen',
        invalidFiles: invalid.map(f => f.originalname),
      });
    }

    // 🌐 Construir las URLs y preparar valores para la base de datos
    const values = images.map(file => [
      product_id,
      `${file.filename}`,
      created_by || null,
    ]);

    // 💾 Insertar múltiples imágenes en la tabla product_images
    const [result] = await pool.query(
      `INSERT INTO product_images (product_id, image_url, created_by) VALUES ?`,
      [values]
    );

    // ✅ Respuesta exitosa
    res.status(201).json({
      message: `${result.affectedRows} imagen(es) guardadas correctamente.`,
      images: values.map(v => v[1])
    });

  } catch (error) {
    console.error('Error al subir imágenes:', error);
    res.status(500).json({ message: 'Error interno al subir imágenes' });
  }
};

export const updateProductImage = async (req, res) => {
  try {
    const { id } = req.params;
    const file = req.file;

    if (!file || !file.mimetype.startsWith('image/')) {
      return res.status(400).json({ message: 'Se requiere una nueva imagen válida' });
    }

    const newUrl = `http://localhost:3000/uploads/images/${file.filename}`;

    const [result] = await pool.query(
      `UPDATE product_images SET image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [newUrl, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Imagen no encontrada' });
    }

    res.json({ message: 'Imagen actualizada correctamente', new_url: newUrl });

  } catch (error) {
    console.error('Error al actualizar imagen:', error);
    res.status(500).json({ message: 'Error al actualizar la imagen' });
  }
};

export const deleteProductImages = async (req, res) => {
  try {
    console.log('BODY recibido:', req.body); // 👈 Agrega esto

    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: 'Debes proporcionar una lista de IDs a eliminar.' });
    }

    const placeholders = ids.map(() => '?').join(', ');
    const [result] = await pool.query(
      `DELETE FROM product_images WHERE id IN (${placeholders})`,
      ids
    );

    res.json({
      message: `${result.affectedRows} imagen(es) eliminada(s) correctamente.`,
      deleted: ids
    });

  } catch (error) {
    console.error('Error al eliminar imágenes:', error);
    res.status(500).json({ message: 'Error interno al eliminar las imágenes.' });
  }
};




