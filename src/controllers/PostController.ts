import { Request, Response } from 'express';
import { PostService } from "@services/PostService";

export class PostsController {
    private postService = new PostService();

    public create = async (req: Request, res: Response) => {
        const post = await this.postService.create(req.user!.id, req.body.content);

        return res.status(201).json({
            error: false,
            message: 'Post criado com sucesso!',
            data: { post },
        });
    };
}
