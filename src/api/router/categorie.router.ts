import { Router } from "express";
import { isAuthenticated } from "../../lib/auth/auth.middleware";
import { listCategorie } from "../controllers/categorie.controller";

const categorieRouter = Router();

categorieRouter.use(isAuthenticated);

categorieRouter.get("/", listCategorie);

export default categorieRouter;
