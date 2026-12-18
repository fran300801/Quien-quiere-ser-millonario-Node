import { response } from 'express';
import UserService from '../database/UserService.js';
import { generarJWT_Roles } from '../helpers/generate_jwt.js';
import { googleVerify } from '../helpers/google-verify.js';

const service = new UserService();

const rolesDe = (user) => [user.rol ? 'admin' : 'jugador'];

const datosUsuario = (user) => ({
    id: user.id_user,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol
});

const controladorAuth = {

    login: async (req, res = response) => {
        const { email, password } = req.body;

        try {
            const user = await service.getPorEmail(email);

            // Si no existe, o es un usuario de Google (sin contraseña), mismo mensaje para no dar pistas
            if (!user || !(await service.comprobarPassword(user, password))) {
                return res.status(401).json({ msg: 'Credenciales incorrectas.' });
            }

            const token = generarJWT_Roles(user.id_user, rolesDe(user));
            return res.status(200).json({ usu: datosUsuario(user), token });

        } catch (error) {
            console.error('Error en login:', error.message);
            return res.status(500).json({ msg: 'Error en el servidor.' });
        }
    },

    registro: async (req, res = response) => {
        const { nombre, email, password } = req.body;

        try {
            const user = await service.registrarUsuario(nombre, email, password);
            console.log('Usuario registrado: ' + nombre);
            return res.status(201).json({ msg: 'Usuario registrado', usu: datosUsuario(user) });

        } catch (error) {
            if (error.name === 'SequelizeUniqueConstraintError') {
                return res.status(409).json({ msg: 'Ya existe un usuario con ese nombre o email.' });
            }
            console.error('No se pudo registrar el usuario:', error.message);
            return res.status(500).json({ msg: 'Registro incorrecto.' });
        }
    },

    // Login/registro con Google: el cliente envía el id_token, lo verificamos y emitimos nuestro propio JWT.
    googleSignin: async (req, res = response) => {
        const { id_token: idToken } = req.body;

        if (!idToken) {
            return res.status(400).json({ msg: 'Falta id_token en la petición.' });
        }

        let datos;
        try {
            datos = await googleVerify(idToken);
        } catch (error) {
            console.error('Error verificando el token de Google:', error.message);
            return res.status(400).json({ msg: 'Token de Google no es válido.' });
        }

        try {
            const { correo, nombre, img } = datos;

            // Si el correo ya está en la BD entra con esa cuenta; si no, se registra como jugador
            let user = await service.getPorEmail(correo);
            if (!user) {
                user = await service.crearUsuarioGoogle(nombre, correo);
                console.log('Usuario registrado con Google: ' + user.nombre);
            }

            const token = generarJWT_Roles(user.id_user, rolesDe(user));
            return res.status(200).json({ usu: datosUsuario(user), img, token });

        } catch (error) {
            console.error('Error en googleSignin:', error.message);
            return res.status(500).json({ msg: 'Error en el servidor.' });
        }
    }
}

export default controladorAuth;
