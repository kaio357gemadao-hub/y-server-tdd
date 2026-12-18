import { Router } from 'express';

import PingController from '@controllers/PingController';
import UsersController from '@controllers/UsersController';

import { ValidateMiddleware } from './middlewares/ValidateMiddleware';

import { createUserSchema, loginSchema, updateUserSchema } from './schemas/user.schema';
import { AuthMiddleware } from './middlewares/AuthMiddleware';
import { createPostSchema } from './schemas/post.schema';
import { PostsController } from '@controllers/PostController';

const routes = Router();

const pingController = new PingController();
const usersController = new UsersController();
const postController = new PostsController();

routes.get('/ping', pingController.index);

routes.post("/signup", ValidateMiddleware.validate(createUserSchema), usersController.create);
routes.post("/login", ValidateMiddleware.validate(loginSchema), usersController.login);
routes.get("/me", AuthMiddleware.check, usersController.me);
routes.patch("/me", AuthMiddleware.check, ValidateMiddleware.validate(updateUserSchema), usersController.update);
routes.delete("/me", AuthMiddleware.check, usersController.delete);

routes.post("/posts", AuthMiddleware.check,
    ValidateMiddleware.validate(createPostSchema),
    postController.create
)

export default routes;
