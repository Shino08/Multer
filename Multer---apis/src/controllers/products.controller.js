import pool from '../db.js'

export const getProducts = async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM products");
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener los productos" });
    }
}

export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: `Producto con id ${id} no encontrado.` });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error("Error al obtener producto por id:", error);
        res.status(500).json({ error: "Error interno al obtener el producto" });
    }
};


export const createProducts = async (req, res) => {
    try {
        const {
            name,
            description,
            category_id,
            price,
            brand,
            stock,
            rating,
            reviews,
            new: isNew,
            best_seller,
            top_rated,
            is_active,
            dimensions,
            weight,
            warranty_information,
            shipping_information,
            availability_status,
            return_policy,
            minimum_order_quantity,
            sku,
            created_by
        } = req.body;

        const files = req.files ?? {};

        // ✅ Miniatura (obligatoria y debe ser imagen)
        const thumbnailFile = files.thumbnail?.[0];
        if (!thumbnailFile || !thumbnailFile.mimetype.startsWith('image/')) {
            return res.status(400).json({ message: 'Miniatura requerida y debe ser una imagen válida.' });
        }

        // ✅ Ficha técnica (opcional, pero si viene debe ser PDF)
        const pdfFile = files.technical_sheet_url?.[0];
        if (pdfFile && pdfFile.mimetype !== 'application/pdf') {
            return res.status(400).json({ message: 'La ficha técnica debe ser un archivo PDF válido.' });
        }

        // 🌐 Guardar solo el nombre del archivo (no ruta completa)
        const thumbnailFilename = thumbnailFile.filename;
        const technicalSheetFilename = pdfFile?.filename ?? null;

        const query = `
  INSERT INTO products (
    name, description, category_id, price, brand, stock, rating, reviews,
    new, best_seller, top_rated, is_active, thumbnail, dimensions, weight,
    warranty_information, shipping_information, availability_status,
    return_policy, minimum_order_quantity, sku, technical_sheet_url, created_by
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`;

        const values = [
            name,
            description,
            category_id,
            price,
            brand,
            stock,
            rating,
            reviews,
            isNew,
            best_seller,
            top_rated,
            is_active,
            thumbnailFilename,
            dimensions,
            weight,
            warranty_information,
            shipping_information,
            availability_status,
            return_policy,
            minimum_order_quantity,
            sku,
            technicalSheetFilename,
            created_by
        ];


        const [result] = await pool.query(query, values);

        res.status(201).json({
            id: result.insertId,
            name,
            thumbnail: thumbnailFilename,
            technical_sheet_url: technicalSheetFilename,
            message: 'Producto creado correctamente'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al crear el producto' });
    }
};

export const putProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            description,
            category_id,
            price,
            brand,
            stock,
            rating,
            reviews,
            new: isNew,
            best_seller,
            top_rated,
            is_active,
            dimensions,
            weight,
            warranty_information,
            shipping_information,
            availability_status,
            return_policy,
            minimum_order_quantity,
            sku,
            created_by
        } = req.body;

        const files = req.files ?? {};

        // Archivos recibidos
        const thumbnailFile = files.thumbnail?.[0];
        const technicalSheetFile = files.technical_sheet_url?.[0];

        let thumbnail = null;
        let technical_sheet_url = null;

        // Validación: thumbnail debe ser una imagen
        if (thumbnailFile) {
            if (!thumbnailFile.mimetype.startsWith('image/')) {
                return res.status(400).json({
                    message: `El archivo de miniatura debe ser una imagen válida. Tipo recibido: ${thumbnailFile.mimetype}`
                });
            }
            thumbnail = thumbnailFile.filename;
        }

        // Validación: ficha técnica debe ser PDF
        if (technicalSheetFile) {
            if (technicalSheetFile.mimetype !== 'application/pdf') {
                return res.status(400).json({
                    message: `La ficha técnica debe ser un archivo PDF. Tipo recibido: ${technicalSheetFile.mimetype}`
                });
            }
            technical_sheet_url = technicalSheetFile.filename;
        }

        // Construcción dinámica del query
        const fields = [];
        const values = [];

        const addField = (fieldName, value) => {
            if (value !== undefined && value !== '') {
                fields.push(`${fieldName} = ?`);
                values.push(value);
            }
        };

        // Campos de texto y numéricos
        addField('name', name);
        addField('description', description);
        addField('category_id', category_id);
        addField('price', price);
        addField('brand', brand);
        addField('stock', stock);
        addField('rating', rating);
        addField('reviews', reviews);
        addField('new', isNew);
        addField('best_seller', best_seller);
        addField('top_rated', top_rated);
        addField('is_active', is_active);
        addField('dimensions', dimensions);
        addField('weight', weight);
        addField('warranty_information', warranty_information);
        addField('shipping_information', shipping_information);
        addField('availability_status', availability_status);
        addField('return_policy', return_policy);
        addField('minimum_order_quantity', minimum_order_quantity);
        addField('sku', sku);
        addField('created_by', created_by);

        // Archivos (solo si existen)
        if (thumbnail) addField('thumbnail', thumbnail);
        if (technical_sheet_url) addField('technical_sheet_url', technical_sheet_url);

        // Si no hay nada que actualizar
        if (fields.length === 0) {
            return res.status(400).json({ message: 'No se proporcionaron campos para actualizar.' });
        }

        // Construir la consulta
        const query = `
      UPDATE products
      SET ${fields.join(', ')}
      WHERE id = ?
    `;

        values.push(id); // último parámetro: el id del producto

        const [result] = await pool.query(query, values);

        // Verifica si se modificó algo
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Producto no encontrado o sin cambios.' });
        }

        res.json({
            message: '✅ Producto actualizado correctamente.',
            affectedRows: result.affectedRows,
            updatedFields: fields.map(f => f.split(' =')[0]) // muestra qué campos se actualizaron
        });

    } catch (error) {
        console.error('❌ Error al actualizar producto:', error);
        res.status(500).json({ error: 'Error interno al actualizar el producto.' });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const query = 'DELETE FROM products WHERE id = ?';
        const [result] = await pool.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Producto no encontrado" });
        }

        res.json({ message: "Producto eliminado correctamente" });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al eliminar el producto" });
    }
};