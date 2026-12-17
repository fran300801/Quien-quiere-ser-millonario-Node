import jwt from 'jsonwebtoken';

export const validarJWT = (req , res , next) => {  //Estas asignaciones son necesarias para almacenar en el request los datos que extraigamos del token.
    const token = req.header('x-token')  //Este nombre será establecido en el cliente también.

    if (!token){
        return res.status(401).json({'msg':'No hay token en la petición.'})
    }

    try {
        
        // const {uid} = jwt.verify(token, process.env.SECRETORPRIVATEKEY)
        const {id_user, rol} = jwt.verify(token, process.env.SECRETORPRIVATEKEY)
        req.id_user = id_user
        req.rol = rol
        console.log(id_user)
        console.log(rol)
        console.log(token)
        next()
        
    }catch(error){
        console.log(error);
        res.status(401).json({'msg':'Token no válido.'})
    }
}
