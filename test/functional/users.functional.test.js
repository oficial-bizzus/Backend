import { describe, test, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";

import app from "../../src/app/app.js";
import sequelize from "../../src/config/database.js";
import { modelApp } from "../../src/config/models.app.js";

import User from "../../src/models/user.model.js";
import Role from "../../src/models/role.model.js";
import UserStatus from "../../src/models/userStatus.model.js";

describe("Nivel 3: Pruebas Funcionales - Reglas de negocio de usuarios", () => {

    const sufijo = Date.now();
    const correo = `funcional_${sufijo}@test.com`;
    const password = "Password123";

    let estado;
    let rol;
    let token = "";
    let idUsuario = "";

    beforeAll(async () => {
        await sequelize.authenticate();
        await modelApp(true);

        [estado] = await UserStatus.findOrCreate({
            where: { userStatus_name: "Activo" },
            defaults: { userStatus_description: "Usuario activo" }
        });

        [rol] = await Role.findOrCreate({
            where: { role_name: "Cliente" },
            defaults: { role_description: "Rol de prueba" }
        });

        const res = await request(app).post("/api/v1/user").send({
            user_user: correo,
            user_password: password,
            userStatus_fk: estado.userStatus_id,
            role_fk: rol.role_id
        });

        idUsuario = res.body.data.id_usuario;

        const login = await request(app).post("/api/v1/user/login").send({
            user_user: correo,
            user_password: password
        });

        token = login.body.token;
    }, 30000);

    afterAll(async () => {
        if (idUsuario) {
            await User.destroy({ where: { id_usuario: idUsuario } });
        }
        await sequelize.close();
    }, 30000);

    test("FT-01: no permite registrar un usuario duplicado (409)", async () => {
        const res = await request(app).post("/api/v1/user").send({
            user_user: correo,
            user_password: password,
            userStatus_fk: estado.userStatus_id,
            role_fk: rol.role_id
        });

        expect(res.status).toBe(409);
        expect(res.body.ok).toBe(false);
    });

    test("FT-02: rechaza datos inválidos con 400 (contraseña corta)", async () => {
        const res = await request(app).post("/api/v1/user").send({
            user_user: `corta_${sufijo}@test.com`,
            user_password: "123",
            userStatus_fk: estado.userStatus_id,
            role_fk: rol.role_id
        });

        expect(res.status).toBe(400);
        expect(res.body.ok).toBe(false);
    });

    test("FT-03: login con contraseña incorrecta devuelve 401", async () => {
        const res = await request(app).post("/api/v1/user/login").send({
            user_user: correo,
            user_password: "incorrecta123"
        });

        expect(res.status).toBe(401);
        expect(res.body).not.toHaveProperty("token");
    });

    test("FT-04: las rutas protegidas exigen token (401)", async () => {
        const res = await request(app).get("/api/v1/user");
        expect(res.status).toBe(401);
    });

    test("FT-05: rechaza un token inválido (401)", async () => {
        const res = await request(app)
            .get("/api/v1/user")
            .set("Authorization", "Bearer token.falso.123");

        expect(res.status).toBe(401);
    });

    test("FT-06: GET /user/:id devuelve el usuario sin exponer la contraseña", async () => {
        const res = await request(app)
            .get(`/api/v1/user/${idUsuario}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.data.id_usuario).toBe(idUsuario);
        expect(res.body.data).not.toHaveProperty("user_password");
    });

    test("FT-07: GET /user/:id con un id inexistente devuelve 404", async () => {
        const res = await request(app)
            .get("/api/v1/user/00000000-0000-4000-8000-000000000000")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
    });

    test("FT-08: la contraseña se guarda cifrada, nunca en texto plano", async () => {
        const usuario = await User.findByPk(idUsuario);
        expect(usuario.user_password).not.toBe(password);
        expect(usuario.user_password).toMatch(/^\$2[ayb]\$/);
    });
});
