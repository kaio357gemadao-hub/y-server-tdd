import { prisma } from '@lib/prisma';
import { Post } from '@prisma/client';

class PostService {
    async create(authorId: string, content: string): Promise<Post> {
        return prisma.post.create({
            data: {
                authorId,
                content,
            },
        });
    }
}
export { PostService };
