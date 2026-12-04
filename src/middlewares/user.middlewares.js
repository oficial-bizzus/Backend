// Middleware genérico de validación con Joi.
// Recibe un esquema y valida req.body antes de llegar al controlador.
export default (schema) => {
    return async (req, res, next) => {
        try {
            // abortEarly:false -> devuelve todos los errores, no solo el primero
            // stripUnknown:false -> se mantienen los campos extra (p. ej. "id" en PUT)
            await schema.validateAsync(req.body, { abortEarly: false });
            next();
        } catch (err) {
            // 400 Bad Request con JSON, en lugar de un 200 con texto plano
            return res.status(400).json({
                ok: false,
                message: "Datos inválidos",
                errors: err.details
                    ? err.details.map((d) => d.message)
                    : [err.message]
            });
        }
    };
};
