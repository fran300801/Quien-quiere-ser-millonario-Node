export const esAdmin = (req, res, next) => {
    if (req.rol !== 'true') {
        return res.status(403).json({'msg':'No es posible el acceso como no admin.'})
    }
    console.log(req.id_user + " accediendo como admin...")
    next()
}

export const esJugador = (req, res, next) => {
    console.log(req.rol)
    if (req.rol !== 'false') {
        return res.status(403).json({'msg':'No es posible el acceso como no jugador.'})
    }
    console.log(req.id_user + " accediendo como jugador...")
    next()
}