import {response,request} from 'express';
import {conx} from '../database/Conexion.js';
import {generarJWT, generarJWT_Roles} from '../helpers/generate_jwt.js'
import bcrypt from 'bcrypt';

const controladorAuth = {

    login: async (req, res = response) => {
        const { email, password: pass } = req.body;

        try {
            const usu = await conx.getUsuarioPorEmail(email);

            if (!usu || usu.length === 0) {
                return res.status(401).json({ msg: 'Credenciales incorrectas.' });
            }

            const user = usu[0];
            const ok = await bcrypt.compare(pass, user.pass);

            if (!ok) {
                return res.status(401).json({ msg: 'Credenciales incorrectas.' });
            }

            const token = await generarJWT(user.id_user, user.rol);

            return res.status(200).json({
                usu: { id: user.id_user, nombre: user.nombre, email: user.email, rol: user.rol },
                token
            });

        } catch (error) {
            console.log(error);
            return res.status(500).json({ msg: 'Error en el servidor.' });
        }
    },

    registro: (req, res = response) => {
        const {nombre, email, password: pass, rol} = req.body;
        try{
            const u = conx.registrarUsuario(nombre, email, pass, rol)
                .then( usu => {
                    console.log('Usuario registrado!  ' + nombre);
                    res.status(201).json({'msg':'Usuario registrado', usu});
                })
                .catch( err => {
                    console.log('‼️ No se pudo registrar el usuario.', err);
                    res.status(500).json({'msg':'Registro incorrecto.'});
                });

            //res.status(200).json({'msg':'Registro ok', nombre, email, pass});
        }
        catch(error){
            console.log(error);
            res.status(500).json({'msg':'Error en el servidor.'});
        }
    }
}

export default controladorAuth;