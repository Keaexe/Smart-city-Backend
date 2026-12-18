import { Router } from "express";
import { moderator } from "../../middleware/authentication/mustBe.ts";
import { authJWT } from "../../middleware/identification/jwt.ts";
import { paginationValidator, reviewValidator, softwareValidator } from "../../middleware/validation.ts";
import {
    createReview,
    deleteReview,
    getAllReviews,
    getMyReviews,
    getReviewById,
    getReviewsBySoftware,
    updateReview,
    getRanking,
    reportReview,
} from "../../controller/review.ts";

const router = Router();

// Ordre des routes importantes

// Route publique : classement des alternatives par note moyenne (Bonus)
router.get("/ranking", reviewValidator.ranking, getRanking);

router.get("/me", authJWT, paginationValidator, getMyReviews);

router.get("/software/:id", softwareValidator.get, paginationValidator, getReviewsBySoftware);

router.get("/", authJWT, moderator, paginationValidator, getAllReviews);
router.get("/:id", authJWT, reviewValidator.id, getReviewById);

// User connecté : ajoute une note (0.5 à 5 étoiles) + un commentaire
router.post("/", authJWT, reviewValidator.create, createReview);

// User connecté : signale un avis inapproprié (report_count + 1)
router.post("/:id/report", authJWT, reviewValidator.id, reportReview);

router.patch("/:id", authJWT, reviewValidator.id, reviewValidator.update, updateReview);
router.delete("/:id", authJWT, reviewValidator.id, deleteReview);

export default router;
