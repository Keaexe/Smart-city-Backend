import prisma from "../database/ORM.ts";
import { Prisma } from "../generated/prisma/client.ts";

import type { Request, Response } from "express";

// Pour chaque avis, on récupère informations sur son auteur + logiciel concerné.

const reviewInclude = {
    user_review_userTouser: {
        select: { id: true, name: true, role: true },
    },
    software_review_softwareTosoftware: {
        select: { id: true, software_draft_software_current_draftTosoftware_draft: { select: { name: true } } },
    },
};

type ReviewWithSoftware = { software_review_softwareTosoftware: { id: number, software_draft_software_current_draftTosoftware_draft: { name: string } } };
const formatReview = <T extends ReviewWithSoftware>({ software_review_softwareTosoftware: software, ...review }: T) => ({
    ...review,
    software_review_softwareTosoftware: { id: software.id, name: software.software_draft_software_current_draftTosoftware_draft.name },
});

// Arrondit la moyenne à une décimale ou renvoie null si pas d'avis.
const arrondir = (moyenne: number | null): number | null => {
    return moyenne === null ? null : Math.round(moyenne * 10) / 10;
};

// Avis logiciel + moyenne des étoiles.
export const getReviewsBySoftware = async (req: Request, res: Response): Promise<void> => {
    try {
        const softwareId = Number(req.params.id);
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);
        const skip = (page - 1) * limit;

        // On vérifie que le logiciel existe, sinon on répond 404
        const software = await prisma.software.findUnique({
            where: { id: softwareId },
            select: { id: true },
        });
        if (!software) {
            res.sendStatus(404);
            return;
        }

        const reviews = await prisma.review.findMany({
            skip,
            take: limit,
            orderBy: { timestamp: "desc" }, // les plus récentes d'abord
            where: { software: softwareId },
            include: reviewInclude,
        });

        // Calcule moyenne sur tous les avis du logiciel sur toutes les pages.
        const stats = await prisma.review.aggregate({
            where: { software: softwareId },
            _avg: { stars_count: true },
            _count: { id: true },
        });
        const total = stats._count.id;

        res.status(200).json({
            average: arrondir(stats._avg.stars_count),
            count: total,
            data: reviews.map(formatReview),
            pagination: {
                page,
                limit,
                total,
            },
        });
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};

// Avis de l'utilisateur connecté
export const getMyReviews = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.session) {
            res.sendStatus(401);
            return;
        }
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);
        const skip = (page - 1) * limit;

        const reviews = await prisma.review.findMany({
            skip,
            take: limit,
            orderBy: { timestamp: "desc" },
            where: { user: req.session.id },
            include: reviewInclude,
        });
        const total = await prisma.review.count({
            where: { user: req.session.id },
        });

        res.status(200).json({
            data: reviews.map(formatReview),
            pagination: {
                page,
                limit,
                total,
            },
        });
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};

export const getAllReviews = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);
        const skip = (page - 1) * limit;

        const reviews = await prisma.review.findMany({
            skip,
            take: limit,
            orderBy: { id: "asc" },
            include: reviewInclude,
        });
        const total = await prisma.review.count();

        res.status(200).json({
            data: reviews.map(formatReview),
            pagination: {
                page,
                limit,
                total,
            },
        });
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};

export const getReviewById = async (req: Request, res: Response): Promise<void> => {
    try {
        const review = await prisma.review.findUnique({
            where: { id: Number(req.params.id) },
            include: reviewInclude,
        });
        if (!review) {
            res.sendStatus(404);
            return;
        }
        res.status(200).json(formatReview(review));
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};

// Ajoute une note et optionnellement un commentaire sur le logiciel.
export const createReview = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.session) {
            res.sendStatus(401);
            return;
        }
        const { software, stars_count, comment } = req.body;

        const existingSoftware = await prisma.software.findUnique({
            where: { id: software },
            select: { id: true },
        });
        if (!existingSoftware) {
            res.status(404).json({ message: "Software not found." });
            return;
        }

        // Un utilisateur ne peut laisser qu'un seul avis par logiciel.
        // S'il veut changer sa note, il doit modifier sa note déjà donnée.
        const alreadyReviewed = await prisma.review.findFirst({
            where: { user: req.session.id, software },
            select: { id: true },
        });
        if (alreadyReviewed) {
            res.status(409).json({ message: "You have already reviewed this software. Please edit your review instead." });
            return;
        }

        const review = await prisma.review.create({
            data: {  // création nouvel avis dans la BD
                user: req.session.id, // On utilise l'identifiant de l'utilisateur connecté.
                software,
                stars_count,
                comment,
                timestamp: new Date(), // enregistrement date actuelle
            },
            select: { id: true },
        });

        res.status(201).json(review);
    } catch (error) {
        // Si un avis existe déjà pour cet utilisateur et pour ce logiciel, on renvoie une erreur 409.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            res.status(409).json({ message: "You have already reviewed this software. Please edit your review instead." });
            return;
        }
        console.error(error);
        res.sendStatus(500);
    }
};

// Modifie la note et/ou le commentaire.
export const updateReview = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.session) {
            res.sendStatus(401);
            return;
        }
        const id = Number(req.params.id);
        const { stars_count, comment } = req.body;

        const review = await prisma.review.findUnique({
            where: { id },
            select: { user: true },
        });
        if (!review) {
            res.sendStatus(404);
            return;
        }

        if (review.user !== req.session.id && req.session.role === "user") {
            res.sendStatus(403);
            return;
        }

        const updatedReview = await prisma.review.update({
            where: { id },
            data: { stars_count, comment },
            include: reviewInclude,
        });

        res.status(200).json(formatReview(updatedReview));
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};
// DELETE /review/:id  (auteur, modérateur)
// Supprimer un avis. Les modérateurs peuvent aussi supprimer les avis inappropriés.
export const deleteReview = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.session) {
            res.sendStatus(401);
            return;
        }
        const id = Number(req.params.id);

        const review = await prisma.review.findUnique({
            where: { id },
            select: { user: true },
        });
        if (!review) {
            res.sendStatus(404);
            return;
        }

        if (review.user !== req.session.id && req.session.role === "user") {
            res.sendStatus(403);
            return;
        }

        await prisma.review.delete({ where: { id } });

        res.sendStatus(204);
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};

// BONUS : classement des alternatives open source, validés et à jour selon leur moyenne des notes.
export const getRanking = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);
        const skip = (page - 1) * limit;

        // On garde seulement les logiciels open source, validés et à jour.
        const where: Prisma.reviewWhereInput = {
            software_review_softwareTosoftware: {
                software_draft_software_current_draftTosoftware_draft: { is_open: true, is_validated: true },
            },
        };

        // On regroupe les avis par logiciel pour calculer leur moyenne.
        // En cas d'égalité, le logiciel avec le plus d'avis passe devant.
        const ranking = await prisma.review.groupBy({
            by: ["software"],
            where,
            _avg: { stars_count: true },
            _count: { id: true },
            orderBy: [{ _avg: { stars_count: "desc" } }, { _count: { id: "desc" } }],
            skip,
            take: limit,
        });

        // On récupère informations logiciels.
        const softwares = await prisma.software.findMany({
            where: { id: { in: ranking.map((element) => element.software) } },
            select: {
                id: true,
                software_draft_software_current_draftTosoftware_draft: { select: { name: true, short_description: true } },
            },
        });
        //Affichage des résultats sous forme de tableau.
        const rankingResult = ranking.map((element, i) => ({
            rank: skip + i + 1,
            software: softwares
                .filter(software => software.id === element.software)
                .map(({ id, software_draft_software_current_draftTosoftware_draft: draft }) => ({ id, ...draft }))[0],
            average: arrondir(element._avg.stars_count),
            review_count: element._count.id,
        }));

        res.status(200).json({ rankingResult, pagination: { page, limit } });
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};
