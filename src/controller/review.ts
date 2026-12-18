import prisma from "../database/ORM.ts";
import { Prisma } from "../generated/prisma/client.ts";

import type { Request, Response } from "express";

// Pour chaque avis, on récupère informations sur son auteur + logiciel concerné.

const reviewInclude = {
    user_review_userTouser: {
        select: { id: true, name: true, role: true },
    },
    software_review_softwareTosoftware: {
        select: { id: true, draft: { select: { name: true } } },
    },
};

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
            data: reviews,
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
            data: reviews,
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

// Liste du back-office avec recherche par nom de logiciel
// Les avis les plus signalés (report_count) apparaissent en premier.
export const getAllReviews = async (req: Request, res: Response): Promise<void> => {
    try {
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);
        const skip = (page - 1) * limit;
        
        const searchedName =
            typeof req.query.searchedName === "string" ? req.query.searchedName.trim() : "";
        const where: Prisma.reviewWhereInput = {};
        
        if (searchedName !== "") {
            where.software_review_softwareTosoftware = {
                name: { contains: searchedName, mode: "insensitive" },
            };
        }

        const reviews = await prisma.review.findMany({
            skip,
            take: limit,
            orderBy: [{ report_count: "desc" }, { id: "asc" }],
            where,
            include: reviewInclude,
        });
        
        const total = await prisma.review.count({ where });

        res.status(200).json({
            data: reviews,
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
        res.status(200).json(review);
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

        res.status(200).json(updatedReview);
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

// Signale un avis inapproprié : report_count augmente de 1.
// Les modérateurs voient ensuite les avis les plus signalés en premier.
export const reportReview = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.session) {
            res.sendStatus(401);
            return;
        }

        await prisma.review.update({
            where: { id: Number(req.params.id) },
            data: { report_count: { increment: 1 } },
        });

        res.sendStatus(204);
    } catch (error) {
        // P2025 : aucun avis avec cet id
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            res.sendStatus(404);
            return;
        }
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
                draft: { is_open: true, is_validated: true },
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
            select: { id: true, draft: { select: { name: true, short_description: true } } },
        });
        //Affichage des résultats sous forme de tableau.
        const rankingResult = ranking.map((element, i) => ({
            rank: skip + i + 1,
            software: softwares.find(software => software.id === element.software),
            average: arrondir(element._avg.stars_count),
            review_count: element._count.id,
        }));

        res.status(200).json({ rankingResult, pagination: { page, limit } });
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};
