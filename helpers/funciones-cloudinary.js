import dotenv from 'dotenv';
dotenv.config();
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Sube la imagen recibida (req.files.archivo) a Cloudinary y devuelve su URL pública y su id.
export const subirArchivo = async (files, extensionesValidas = ['png', 'jpg', 'jpeg', 'webp'], carpeta = 'perfiles') => {
    return new Promise(async (resolve, reject) => {
        const { archivo } = files;
        const nombreCortado = archivo.name.split('.');
        const extension = nombreCortado[nombreCortado.length - 1].toLowerCase();

        // Validar la extensión
        if (!extensionesValidas.includes(extension)) {
            fs.promises.unlink(archivo.tempFilePath).catch(() => {});
            return reject(`La extensión ${extension} no es permitida - ${extensionesValidas}`);
        }

        const { tempFilePath } = archivo;

        try {
            const uploaded = await cloudinary.uploader.upload(tempFilePath, { folder: carpeta });
            const { secure_url, public_id } = uploaded;
            resolve({ secure_url, public_id });
        } catch (error) {
            reject(error);
        } finally {
            // El archivo temporal ya no hace falta
            fs.promises.unlink(tempFilePath).catch(() => {});
        }
    });
};
