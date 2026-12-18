export const esAdmin = (req, res, next) => {
    if (!req.roles || !req.roles.includes('admin')) {
        return res.status(403).json({ msg: 'No es posible el acceso como no admin.' });
    }
    next();
}

export const esJugador = (req, res, next) => {
    if (!req.roles || !req.roles.includes('jugador')) {
        return res.status(403).json({ msg: 'No es posible el acceso como no jugador.' });
    }
    next();
}
