import bcrypt from 'bcrypt';
import { User } from '../models/asociaciones.js';

class UserService {

    async getPorEmail(email) {
        return await User.findOne({ where: { email } });
    }

    async getPorId(id_user) {
        return await User.findByPk(id_user);
    }

    async registrarUsuario(nombre, email, password) {
        const pass = await bcrypt.hash(password, 10);
        return await User.create({ nombre, email, pass, rol: false });
    }

    async crearUsuarioGoogle(nombre, email) {
        // nombre es único en la BD: si ya existe, le añadimos un sufijo
        let nombreFinal = (nombre || email.split('@')[0]).slice(0, 40);
        const existe = await User.findOne({ where: { nombre: nombreFinal } });
        if (existe) {
            nombreFinal = `${nombreFinal}-${Math.floor(Math.random() * 10000)}`;
        }
        return await User.create({ nombre: nombreFinal, email, pass: null, rol: false });
    }

    // esto es para los usuarios de google porque no tienen pass.
    async comprobarPassword(usuario, password) {
        if (!usuario.pass) {
            return false
        };
        return await bcrypt.compare(password, usuario.pass);
    }

    async actualizarFoto(id_user, img) {
        const usuario = await this.getPorId(id_user);
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        } 
        return await usuario.update({ img });
    }
}

export default UserService;
