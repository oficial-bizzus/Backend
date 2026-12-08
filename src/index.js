
// src/index.js
import dotenv from "dotenv";
import app from "./app/app.js";
import { modelApp } from "./config/models.app.js";

dotenv.config();

const PORT = process.env.SERVER_PORT || 3001;

const startServer = async () => {
    try {
        await modelApp(true);

        app.listen(PORT, () => {
            console.log(`Servidor conectado en el puerto ${PORT}`);
        });

    } catch (error) {
        console.error("Error al iniciar el servidor:", error);
        process.exit(1);
    }
};


await startServer();
