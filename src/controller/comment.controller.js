
export const showIdComment = async (req, res) => {
    try {
        // Obtiene el id enviado por la URL
        const { id } = req.params;

        // Busca el comentario utilizando su llave primaria
        const comment = await commentModel.findByPk(id);

        // Verifica si el comentario existe
        if (!comment) {
            return res.status(404).json({
                message: "Comentario no encontrado"
            });
        }

        // Devuelve el comentario encontrado
        return res.status(200).json({
            message: "Comentario encontrado correctamente",
            comment
        });

    } catch (error) {
        // Registra el error sin incluir datos proporcionados por el usuario
        console.error("Error al consultar el comentario");

        return res.status(500).json({
            message: "Error al consultar el comentario"
        });
    }
};
