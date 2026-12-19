export const esAdmin = (req, res, next) => {
    if (req.rol !== 1) {
        return res.status(403).json({'msg':'No es posible el acceso como no admin.'}) 
    }
    console.log("Persona con id " + req.uid + " accediendo como admin...")
    next()
}

export const esJugador = (req, res, next) => {
    console.log(req.rol)
    if (req.rol !== 0) {
        return res.status(403).json({'msg':'No es posible el acceso como no jugador.'})
    }
    console.log("Persona con id " + req.uid + " accediendo como jugador...")
    next()
}
