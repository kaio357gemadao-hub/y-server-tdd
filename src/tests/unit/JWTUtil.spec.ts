import { describe, it, expect, beforeAll } from 'vitest';
import { JWTUtil } from '../../utils/JWTUtil';

describe('[./src/utils/JWTUtil.ts] Testando a classe', () => {
    beforeAll(() => {
        process.env.JWT_SECRET = 'secret-test';
    });

    it('Deve gerar token pro usuário e recuperar o userId', () => {
        const token = JWTUtil.signUserToken('user-id');

        expect(JWTUtil.getUserIdByToken(token)).toBe('user-id');
    });

    it('Deve retornar false quando o token de usuário for inválido', () => {
        const response = JWTUtil.getUserIdByToken('abc');

        expect(response).toBe(false);
    });

    it('Deve retornar false quado o token for registrado com outra secret', () => {
        const token = JWTUtil.signUserToken('user-id');
        const oldTokenResponse = JWTUtil.getUserIdByToken(token);

        process.env.JWT_SECRET += "-new";
        const response = JWTUtil.getUserIdByToken(token);

        expect(oldTokenResponse).toBe("user-id");
        expect(response).toBe(false);
    });
});
