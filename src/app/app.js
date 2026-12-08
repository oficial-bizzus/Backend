
// Importa Express
import express from 'express';

// Importa Morgan
import morgan from "morgan";

// Importa CORS
import cors from 'cors';

// Importa cookie-parser
import cookieParser from 'cookie-parser';

// IMPORTACIÓN DE RUTAS
import userRouter from "../routers/user.router.js";
import userStatusRouter from "../routers/userStatus.router.js";
import roleRouter from "../routers/role.router.js";
import productRouter from "../routers/product.router.js";
import categoryRouter from "../routers/category.router.js";
import commentRouter from "../routers/comment.router.js";
import pqrsRouter from "../routers/pqrs.router.js";
import ventasRouter from "../routers/ventas.router.js";
import metodoPagoRouter from "../routers/metodo_pago.router.js";
import metodoenvioRouter from "../routers/metodo_envio.router.js";
import detalleVentasRouter from "../routers/detalle_ventas.router.js";
import carritoRouter from "../routers/carrito.router.js";
import carritoitemsRouter from "../routers/carrito_items.router.js";
import notificacionesRouter from "../routers/notificaciones.router.js";

// CREACIÓN DEL SERVIDOR
const app = express();

// CORRECCIÓN DE SEGURIDAD
// Evita revelar información de la versión de Express
app.disable('x-powered-by');

// MIDDLEWARES GLOBALES
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));

app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// REGISTRO DE RUTAS
app.use("/api/v1", userRouter);
app.use("/api/v1", userStatusRouter);
app.use("/api/v1", roleRouter);
app.use("/api/v1", productRouter);
app.use("/api/v1", categoryRouter);
app.use("/api/v1", commentRouter);
app.use("/api/v1", pqrsRouter);
app.use("/api/v1", ventasRouter);
app.use("/api/v1", metodoPagoRouter);
app.use("/api/v1", metodoenvioRouter);
app.use("/api/v1", detalleVentasRouter);
app.use("/api/v1", carritoRouter);
app.use("/api/v1/carrito_items", carritoitemsRouter);
app.use("/api/v1/notificaciones", notificacionesRouter);

// RUTA PARA ENDPOINTS NO ENCONTRADOS
app.use((req, res) => {
    res.status(404).json({
        message: "Endpoint not found"
    });
});

// EXPORTACIÓN DE LA APLICACIÓN
export default app;
