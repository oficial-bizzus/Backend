
import jwt from 'jsonwebtoken';

const verificarToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            mensaje: 'Token no proporcionado'
        });
    }

    const partes = authHeader.split(' ');

    if (
        partes.length !== 2 ||
        partes[0] !== 'Bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            mensaje: 'Token inválido'
        });
    }

    const token = partes[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.usuario = decoded;

        return next();

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido'
        });
    }
};

export default verificarToken;
