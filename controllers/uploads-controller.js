import { response } from 'express';
import { subirArchivo } from '../helpers/funciones-cloudinary.js';
import UserService from '../database/UserService.js';

const service = new UserService();

// Sube la foto de perfil del usuario logueado (solo usuarios registrados con correo y contraseña).
const cargarArchivo = async (req, res = response) => {
    try {
        const usuario = await service.getPorId(req.uid);
        if (!usuario) {
            return res.status(404).json({ msg: 'Usuario no encontrado.' });
        }

        // Los usuarios de Google no tienen contraseña y mantienen su foto de Google
        if (!usuario.pass) {
            return res.status(403).json({ msg: 'Los usuarios de Google no pueden cambiar su foto de perfil.' });
        }

        // Se admiten png, jpg, jpeg y webp y se guardan en la carpeta 'perfiles' de Cloudinary.
        const { secure_url, public_id } = await subirArchivo(req.files, undefined, 'perfiles');
        await service.actualizarFoto(usuario.id_user, secure_url);

        console.log('secure url:', secure_url, '       public-id: ', public_id);
        res.json({ secure_url, public_id });
    } catch (msg) {
        console.error('Error subiendo la foto:', msg?.message || msg);
        res.status(400).json({ msg: typeof msg === 'string' ? msg : 'No se pudo subir la imagen.' });
    }
};

export { cargarArchivo };
