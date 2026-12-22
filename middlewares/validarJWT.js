import jwt from 'jsonwebtoken';

export const validarJWT = (req, res, next) => {
    // El token solo se acepta en la cabecera x-token
    const token = req.header('x-token');

    if (!token) {
        return res.status(401).json({ msg: 'No hay token en la petición.' });
    }

    const secret = process.env.SECRETORPRIVATEKEY;
    if (!secret) {
        return res.status(500).json({ msg: 'SECRETORPRIVATEKEY no está configurada.' });
    }

    try {
        const { user_id, rol } = jwt.verify(token, secret);
        req.uid = user_id;
        req.rol = rol;
        return next();
    } catch (error) {
        return res.status(401).json({ msg: 'Token no válido.' });
    }
}

export const validarJWT_GQL = (context) => {
    const token = context.req.headers['x-token'];
    if (!token) {
        throw new Error('No hay token en la solicitud.');
    }

    try {
        const payload = jwt.verify(token, process.env.SECRETORPRIVATEKEY);
        const uid = payload.user_id ?? payload.uid;
        const roles = payload.rol ?? payload.roles;

        if (!uid) {
            throw new Error('Token sin user_id.');
        }

        context.user = { uid, user_id: uid, roles, rol: roles };
    } catch (error) {
        throw new Error('Token no válido.');
    }

    return context;
};
