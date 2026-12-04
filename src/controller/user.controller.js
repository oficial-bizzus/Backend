import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { faker } from "@faker-js/faker";
import userModel from "../models/user.model.js";

// =====================================
// CREAR USUARIO
// =====================================

export const createUser = async (req, res) => {
    try {
        const {
            user_user,
            user_password,
            userStatus_fk,
            role_fk
        } = req.body;

        if (!user_user || !user_password || !userStatus_fk || !role_fk) {
            return res.status(400).json({
                ok: false,
                message: "Todos los campos son obligatorios"
            });
        }

        const passwordHash = await bcrypt.hash(user_password, 10);

        const newUser = await userModel.create({
            user_user,
            user_password: passwordHash,
            userStatus_fk,
            role_fk
        });

        return res.status(201).json({
            ok: true,
            status: 201,
            message: "Usuario creado correctamente",
            data: {
                id_usuario: newUser.id_usuario,
                user_user: newUser.user_user,
                userStatus_fk: newUser.userStatus_fk,
                role_fk: newUser.role_fk
            }
        });

    } catch (error) {
        // Usuario duplicado (user_user es UNIQUE)
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                ok: false,
                message: "El usuario ya existe"
            });
        }

        console.error("ERROR CREATE USER:", error);

        return res.status(500).json({
            ok: false,
            message: "Error al crear usuario",
            error: error.message
        });
    }
};

// =====================================
// MOSTRAR TODOS LOS USUARIOS
// =====================================

export const showUser = async (req, res) => {
    try {
        const users = await userModel.findAll({
            attributes: [
                "id_usuario",
                "user_user",
                "userStatus_fk",
                "role_fk"
            ]
        });

        return res.status(200).json({
            ok: true,
            message: "Usuarios encontrados",
            data: users
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            ok: false,
            message: "Error al consultar usuarios",
            error: error.message
        });
    }
};

// =====================================
// MOSTRAR USUARIO POR ID
// =====================================

export const showUserId = async (req, res) => {
    try {
        const id = req.params?.id ?? req.body?.id;

        if (!id) {
            return res.status(400).json({
                ok: false,
                message: "Debes proporcionar el ID del usuario"
            });
        }

        const user = await userModel.findOne({
            where: {
                id_usuario: id
            },
            attributes: [
                "id_usuario",
                "user_user",
                "userStatus_fk",
                "role_fk"
            ]
        });

        if (!user) {
            return res.status(404).json({
                ok: false,
                message: "Usuario no encontrado"
            });
        }

        return res.status(200).json({
            ok: true,
            message: "Usuario encontrado",
            data: user
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            ok: false,
            message: "Error al consultar usuario",
            error: error.message
        });
    }
};

// =====================================
// ACTUALIZAR USUARIO
// =====================================

export const updateUser = async (req, res) => {
    try {
        const id = req.params?.id ?? req.body?.id;

        const {
            user_user,
            user_password,
            userStatus_fk,
            role_fk
        } = req.body;

        if (!id) {
            return res.status(400).json({
                ok: false,
                message: "Debes proporcionar el ID del usuario"
            });
        }

        const user = await userModel.findOne({
            where: {
                id_usuario: id
            }
        });

        if (!user) {
            return res.status(404).json({
                ok: false,
                message: "Usuario no encontrado"
            });
        }

        const updateData = {};

        if (user_user !== undefined) {
            updateData.user_user = user_user;
        }

        if (userStatus_fk !== undefined) {
            updateData.userStatus_fk = userStatus_fk;
        }

        if (role_fk !== undefined) {
            updateData.role_fk = role_fk;
        }

        if (user_password) {
            updateData.user_password = await bcrypt.hash(
                user_password,
                10
            );
        }

        await user.update(updateData);

        return res.status(200).json({
            ok: true,
            message: "Usuario actualizado correctamente",
            data: {
                id_usuario: user.id_usuario,
                user_user: user.user_user,
                userStatus_fk: user.userStatus_fk,
                role_fk: user.role_fk
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            ok: false,
            message: "Error al actualizar usuario",
            error: error.message
        });
    }
};

// =====================================
// ELIMINAR USUARIO
// =====================================

export const deleteUser = async (req, res) => {
    try {
        const id = req.params?.id ?? req.body?.id;

        if (!id) {
            return res.status(400).json({
                ok: false,
                message: "Debes proporcionar el ID del usuario"
            });
        }

        const user = await userModel.findOne({
            where: {
                id_usuario: id
            }
        });

        if (!user) {
            return res.status(404).json({
                ok: false,
                message: "Usuario no encontrado"
            });
        }

        await user.destroy();

        return res.status(200).json({
            ok: true,
            message: "Usuario eliminado correctamente"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            ok: false,
            message: "Error al eliminar usuario",
            error: error.message
        });
    }
};

// =====================================
// CREAR USUARIO FALSO
// =====================================

export const createUserfk = async (req, res) => {
    try {
        const passwordHash = await bcrypt.hash(
            faker.internet.password(),
            10
        );

        const newUser = await userModel.create({
            user_user: faker.internet.email(),
            user_password: passwordHash,
            userStatus_fk: 1,
            role_fk: 1
        });

        return res.status(201).json({
            ok: true,
            message: "Usuario falso creado correctamente",
            id_usuario: newUser.id_usuario
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            ok: false,
            message: "Error al crear usuario falso",
            error: error.message
        });
    }
};

// =====================================
// LOGIN
// =====================================

export const loginUser = async (req, res) => {
    try {
        const {
            user_user,
            user_password
        } = req.body;

        if (!user_user || !user_password) {
            return res.status(400).json({
                ok: false,
                message: "El correo y la contraseña son obligatorios"
            });
        }

        const user = await userModel.findOne({
            where: {
                user_user
            }
        });

        if (!user) {
            return res.status(401).json({
                ok: false,
                message: "Correo o contraseña incorrectos"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            user_password,
            user.user_password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                ok: false,
                message: "Correo o contraseña incorrectos"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                ok: false,
                message: "JWT_SECRET no está configurado"
            });
        }

        const token = jwt.sign(
            {
                id: user.id_usuario,
                role: user.role_fk
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 1000
        });

        return res.status(200).json({
            ok: true,
            message: "Inicio de sesión exitoso",
            token,
            user: {
                id: user.id_usuario,
                email: user.user_user,
                role: user.role_fk
            }
        });

    } catch (error) {
        console.error("ERROR LOGIN:", error);

        return res.status(500).json({
            ok: false,
            message: "Error interno del servidor",
            error: error.message
        });
    }
};

// =====================================
// LOGOUT
// =====================================

export const logoutUser = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    return res.status(200).json({
        ok: true,
        message: "Sesión cerrada correctamente"
    });
};

// =====================================
// EXPORTAR CONTROLADOR
// =====================================

const UserController = {
    createUser,
    showUser,
    showUserId,
    updateUser,
    deleteUser,
    createUserfk,
    loginUser,
    logoutUser
};

export default UserController;