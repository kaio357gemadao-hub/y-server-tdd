import { z } from 'zod';

export const createPostSchema = z.object({
    body: z.object({
        content: z.string({ error: 'O conteúdo é obrigatório' })
            .trim()
            .min(1, 'O post não pode estar vazio')
            .max(280, 'Máximo de 280 caracteres'),
    }),
});
