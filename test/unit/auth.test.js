
import { describe, test, expect, vi } from "vitest";
import verificarToken from "../../src/middlewares/middlewares.auth.js";
import bcrypt from "bcryptjs";

describe("Nivel 1: Pruebas Unitarias - Backend", () => {

    test("UT-03: verificarToken debe retornar 401 si no hay autorización", () => {

        const req = {
            headers: {}
        };

        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn()
        };

        const next = vi.fn();

        verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);

        expect(res.json).toHaveBeenCalledWith({
            mensaje: "Token no proporcionado"
        });

        expect(next).not.toHaveBeenCalled();
    });

    test("UT-04: bcrypt debe encriptar la contraseña", async () => {

        const password = "miPassword123";

        const hash = await bcrypt.hash(password, 10);

        expect(hash).not.toBe(password);

        expect(hash).toMatch(/^\$2[ayb]\$.{56}$/);
    });

    test("UT-05: bcrypt.compare debe validar correctamente", async () => {

        const password = "miPassword123";

        const hash = await bcrypt.hash(password, 10);

        const resultadoCorrecto = await bcrypt.compare(password, hash);

        const resultadoIncorrecto = await bcrypt.compare(
            "password_incorrecta",
            hash
        );

        expect(resultadoCorrecto).toBe(true);

        expect(resultadoIncorrecto).toBe(false);
    });

});
