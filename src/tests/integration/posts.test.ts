import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

import app from "../../app";
import { prisma } from "../../lib/prisma";

describe("Posts CRUD (Integration)", () => {
    let user1Token: string;
    let user1Id: string;
    let user2Token: string;
    let createdPostId: string;

    beforeAll(async () => {
        await prisma.post.deleteMany();
        await prisma.user.deleteMany();

        // Cria e autentica o Usuário 1 (autor dos posts)
        const signup1 = await request(app).post("/signup").send({
            name: "Usuario Um",
            username: "usuario-um",
            email: "um@ifpa.edu.br",
            password: "password123",
        });
        user1Id = signup1.body.data.user.id;

        const login1 = await request(app).post("/login").send({
            email: "um@ifpa.edu.br",
            password: "password123",
        });
        user1Token = login1.body.data.token;

        // Cria e autentica o Usuário 2 (para testar permissões de edição/exclusão)
        await request(app).post("/signup").send({
            name: "Usuario Dois",
            username: "usuario-dois",
            email: "dois@ifpa.edu.br",
            password: "password123",
        });

        const login2 = await request(app).post("/login").send({
            email: "dois@ifpa.edu.br",
            password: "password123",
        });
        user2Token = login2.body.data.token;
    });

    afterAll(async () => {
        await prisma.post.deleteMany();
        await prisma.user.deleteMany();
    });

    describe("POST /posts", () => {
        it("deve retornar 401 se o usuário não estiver autenticado", async () => {
            const response = await request(app)
                .post("/posts")
                .send({ content: "Post sem autenticação" });

            expect(response.status).toBe(401);
            expect(response.body.error).toBe(true);
        });

        it("deve retornar 400 se o conteúdo estiver vazio ou ausente", async () => {
            const response = await request(app)
                .post("/posts")
                .set("Authorization", `Bearer ${user1Token}`)
                .send({ content: "" });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe(true);
        });

        it("deve criar um novo post com sucesso e retornar 201", async () => {
            const response = await request(app)
                .post("/posts")
                .set("Authorization", `Bearer ${user1Token}`)
                .send({ content: "Meu primeiro post com TDD!" });

            expect(response.status).toBe(201);
            expect(response.body.error).toBe(false);
            expect(response.body.data.post).toMatchObject({
                content: "Meu primeiro post com TDD!",
                authorId: user1Id,
            });
            expect(response.body.data.post.id).toBeDefined();

            createdPostId = response.body.data.post.id;
        });
    });

    describe("GET /posts", () => {
        it("deve listar todos os posts cadastrados e retornar 200", async () => {
            const response = await request(app).get("/posts");

            expect(response.status).toBe(200);
            expect(response.body.error).toBe(false);
            expect(Array.isArray(response.body.data.posts)).toBe(true);
            expect(response.body.data.posts.length).toBeGreaterThanOrEqual(1);
            expect(response.body.data.posts[0]).toMatchObject({
                id: createdPostId,
                content: "Meu primeiro post com TDD!",
                authorId: user1Id,
            });
        });
    });

    describe("GET /posts/:id", () => {
        it("deve retornar 404 se o post não existir", async () => {
            const response = await request(app).get("/posts/id-inexistente");

            expect(response.status).toBe(404);
            expect(response.body.error).toBe(true);
        });

        it("deve retornar os dados de um post específico e status 200", async () => {
            const response = await request(app).get(`/posts/${createdPostId}`);

            expect(response.status).toBe(200);
            expect(response.body.error).toBe(false);
            expect(response.body.data.post).toMatchObject({
                id: createdPostId,
                content: "Meu primeiro post com TDD!",
                authorId: user1Id,
            });
        });
    });

    describe("PATCH /posts/:id", () => {
        it("deve retornar 401 se o usuário não estiver autenticado", async () => {
            const response = await request(app)
                .patch(`/posts/${createdPostId}`)
                .send({ content: "Tentativa sem token" });

            expect(response.status).toBe(401);
            expect(response.body.error).toBe(true);
        });

        it("deve retornar 400 se o novo conteúdo for inválido", async () => {
            const response = await request(app)
                .patch(`/posts/${createdPostId}`)
                .set("Authorization", `Bearer ${user1Token}`)
                .send({ content: "" });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe(true);
        });

        it("deve retornar 404 se o post não existir", async () => {
            const response = await request(app)
                .patch("/posts/id-inexistente")
                .set("Authorization", `Bearer ${user1Token}`)
                .send({ content: "Conteúdo atualizado" });

            expect(response.status).toBe(404);
            expect(response.body.error).toBe(true);
        });

        it("deve retornar 403 se o usuário tentar editar o post de outro autor", async () => {
            const response = await request(app)
                .patch(`/posts/${createdPostId}`)
                .set("Authorization", `Bearer ${user2Token}`)
                .send({ content: "Tentativa de invasão" });

            expect(response.status).toBe(403);
            expect(response.body.error).toBe(true);
        });

        it("deve atualizar o conteúdo do post do próprio autor e retornar 200", async () => {
            const response = await request(app)
                .patch(`/posts/${createdPostId}`)
                .set("Authorization", `Bearer ${user1Token}`)
                .send({ content: "Post editado com sucesso!" });

            expect(response.status).toBe(200);
            expect(response.body.error).toBe(false);
            expect(response.body.data.post).toMatchObject({
                id: createdPostId,
                content: "Post editado com sucesso!",
                authorId: user1Id,
            });
        });
    });

    describe("DELETE /posts/:id", () => {
        it("deve retornar 401 se o usuário não estiver autenticado", async () => {
            const response = await request(app).delete(`/posts/${createdPostId}`);

            expect(response.status).toBe(401);
            expect(response.body.error).toBe(true);
        });

        it("deve retornar 404 se o post não existir", async () => {
            const response = await request(app)
                .delete("/posts/id-inexistente")
                .set("Authorization", `Bearer ${user1Token}`);

            expect(response.status).toBe(404);
            expect(response.body.error).toBe(true);
        });

        it("deve retornar 403 se o usuário tentar deletar o post de outro autor", async () => {
            const response = await request(app)
                .delete(`/posts/${createdPostId}`)
                .set("Authorization", `Bearer ${user2Token}`);

            expect(response.status).toBe(403);
            expect(response.body.error).toBe(true);
        });

        it("deve deletar o post do próprio autor e retornar 200", async () => {
            const response = await request(app)
                .delete(`/posts/${createdPostId}`)
                .set("Authorization", `Bearer ${user1Token}`);

            expect(response.status).toBe(200);
            expect(response.body.error).toBe(false);

            // Confirma que o post realmente foi removido do banco
            const check = await request(app).get(`/posts/${createdPostId}`);
            expect(check.status).toBe(404);
        });
    });
});
