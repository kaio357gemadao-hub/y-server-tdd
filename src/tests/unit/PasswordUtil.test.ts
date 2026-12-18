import { describe, it, expect } from 'vitest';
import { PasswordUtil } from '../../utils/PasswordUtil';

describe('[./src/utils/PasswordUtil.ts] Testando a classe', () => {

    it('deve gerar hash diferente da senha original', async () => {
        const hash = await PasswordUtil.hash('Senha@123');
        expect(hash).not.toBe('Senha@123');
        expect(await PasswordUtil.verify('Senha@123', hash)).toBe(true);
    });

    it('deve retornar false para senha errada', async () => {
        const hash = await PasswordUtil.hash('Senha@123');
        const valido = await PasswordUtil.verify('Outra', hash);
        expect(valido).toBe(false);
    });

});
