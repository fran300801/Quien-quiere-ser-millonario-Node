import jwt from 'jsonwebtoken'
import dotenv from 'dotenv';
dotenv.config();

export const generarJWT = (user_id = '') => {
    //En el token podemos hacer que viaje (en el payload) el id de ese usuario. No supone un gran fallo de seguridad y nos permite sacar la información del mismo en los middleware.
    console.log("‼️ UID:" + user_id)
    console.log("SECRET:", process.env.SECRETORPRIVATEKEY);
    let token = jwt.sign({ user_id }, process.env.SECRETORPRIVATEKEY, {
        expiresIn: '4h' 
      });
    return token;
}


export const generarJWT_Roles = (user_id = '', rol = []) => {
    //En el token podemos hacer que viaje (en el payload) el id de ese usuario. No supone un gran fallo de seguridad y nos permite sacar la información del mismo en los middleware.
    console.log("‼️ UID:" + user_id)
    console.log("SECRET:", process.env.SECRETORPRIVATEKEY)
    let token = jwt.sign({ user_id, rol }, process.env.SECRETORPRIVATEKEY, {
        expiresIn: '4h' 
      });
    return token;
}


