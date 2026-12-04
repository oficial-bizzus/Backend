import { describe, test, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";

import app from "../../src/app/app.js";
import sequelize from "../../src/config/database.js";
import { modelApp } from "../../src/config/models.app.js";

import User from "../../src/models/user.model.js";
import Role from "../../src/models/role.model.js";
import UserStatus from "../../src/models/userStatus.model.js";

import bcrypt from "bcrypt";

describe("Nivel 2: Pruebas de Integración - Usuarios", () => {

    let token = "";
    let idUsuarioCreado = "";
    let correoPrueba = "";

    let estado;
    let rol;

    beforeAll(async () => {

        // Conectar con la base de datos
        await sequelize.authenticate();

        // Inicializar relaciones y sincronizar modelos
        await modelApp(true);

        // Usar un estado y un rol existentes; si la BD está vacía los creamos
        [estado] = await UserStatus.findOrCreate({
            where: { userStatus_name: "Activo" },
            defaults: { userStatus_description: "Usuario activo" }
        });

        [rol] = await Role.findOrCreate({
            where: { role_name: "Cliente" },
            defaults: { role_description: "Rol de prueba" }
        });

        // Crear correo único para la prueba
        correoPrueba = `integracion_${Date.now()}@test.com`;

    }, 30000);


    // IT-01: Crear usuario
    test("IT-01: POST /api/v1/user debe crear un usuario", async () => {

        const nuevoUsuario = {
            user_user: correoPrueba,
            user_password: "Password123",
            userStatus_fk: estado.userStatus_id,
            role_fk: rol.role_id
        };

        const response = await request(app)
            .post("/api/v1/user")
            .send(nuevoUsuario);

        expect(response.status).toBe(201);
        expect(response.body.ok).toBe(true);
        expect(response.body.data).toHaveProperty("id_usuario");

        idUsuarioCreado = response.body.data.id_usuario;

        // Comprobar directamente en Sequelize
        const usuarioBD = await User.findByPk(idUsuarioCreado);

        expect(usuarioBD).not.toBeNull();
        expect(usuarioBD.user_user).toBe(correoPrueba);

        // Comprobar que la contraseña esté cifrada
        const passwordCorrecta = await bcrypt.compare(
            "Password123",
            usuarioBD.user_password
        );

        expect(passwordCorrecta).toBe(true);

    });


    // IT-02: Login
    test("IT-02: POST /api/v1/user/login debe iniciar sesión", async () => {

        const response = await request(app)
            .post("/api/v1/user/login")
            .send({
                user_user: correoPrueba,
                user_password: "Password123"
            });

        expect(response.status).toBe(200);
        expect(response.body.ok).toBe(true);
        expect(response.body).toHaveProperty("token");

        token = response.body.token;

        expect(typeof token).toBe("string");
        expect(token.length).toBeGreaterThan(0);

    });


    // IT-03: Listar usuarios
    test("IT-03: GET /api/v1/user debe listar usuarios con JWT", async () => {

        const response = await request(app)
            .get("/api/v1/user")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.ok).toBe(true);
        expect(Array.isArray(response.body.data)).toBe(true);

        const usuarioEncontrado = response.body.data.find(
            usuario => usuario.id_usuario === idUsuarioCreado
        );

        expect(usuarioEncontrado).toBeDefined();

    });


    // IT-04: Actualizar usuario
    test("IT-04: PUT /api/v1/user debe actualizar el usuario", async () => {

        const nuevoCorreo = `actualizado_${Date.now()}@test.com`;

        const response = await request(app)
            .put("/api/v1/user")
            .set("Authorization", `Bearer ${token}`)
            .send({
                id: idUsuarioCreado,
                user_user: nuevoCorreo
            });

        expect(response.status).toBe(200);
        expect(response.body.ok).toBe(true);

        const usuarioActualizado = await User.findByPk(idUsuarioCreado);

        expect(usuarioActualizado.user_user).toBe(nuevoCorreo);

        correoPrueba = nuevoCorreo;

    });


    // IT-05: Eliminar usuario
    test("IT-05: DELETE /api/v1/user/:id debe eliminar el usuario", async () => {

        const response = await request(app)
            .delete(`/api/v1/user/${idUsuarioCreado}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                id: idUsuarioCreado
            });

        expect(response.status).toBe(200);
        expect(response.body.ok).toBe(true);

        const usuarioEliminado = await User.findByPk(idUsuarioCreado);

        expect(usuarioEliminado).toBeNull();

    });


    afterAll(async () => {

        // Si alguna prueba falla antes de eliminarlo,
        // intentamos borrar únicamente nuestro usuario.
        if (idUsuarioCreado) {
            await User.destroy({
                where: {
                    id_usuario: idUsuarioCreado
                }
            });
        }

        await sequelize.close();

    }, 30000);

});
