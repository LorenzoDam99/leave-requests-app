import { Router } from "express";
import { isAuthenticated, isDipendente, isResponsabile } from "../../lib/auth/auth.middleware";
import { validate } from "../../lib/validation-middleware";
import { AddRichiestaPermessoDto, UpdateRichiestaDto } from "../dtos/richiestapermessoDto";
import {
    addPermit,
    updatePermit,
    deletePermit,
    listPermit,
    getPermitById,
    getDaApprovare,
    approvaPermit,
    rifiutaPermit,
    getAggregato,
} from "../controllers/permesso.controller";

const permitRouter = Router();

permitRouter.use(isAuthenticated);

// Rotte con path fisso: devono stare prima di /:id
permitRouter.get("/da-approvare", isResponsabile, getDaApprovare);
permitRouter.get("/aggregato", isResponsabile, getAggregato);

permitRouter.get("/", listPermit);
permitRouter.post("/", isDipendente, validate(AddRichiestaPermessoDto), addPermit);

permitRouter.get("/:id", getPermitById);
permitRouter.put("/:id", isDipendente, validate(UpdateRichiestaDto), updatePermit);
permitRouter.put("/:id/approva", isResponsabile, approvaPermit);
permitRouter.put("/:id/rifiuta", isResponsabile, rifiutaPermit);
permitRouter.delete("/:id", isResponsabile, deletePermit);

export default permitRouter;
