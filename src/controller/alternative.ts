import { type Request, type Response } from "express";
import prisma from "../database/ORM.ts";
import { type Prisma } from "../generated/prisma/client.js";

// Constante qui demande a Prisma de ne renvoyer, pour chaque logiciel d'un lien, attribut demandé rien autre
const softwareInfo = {
    select: { id: true, name: true, short_description: true, is_validated: true, is_current: true }
};

// GET /alternative : liste paginée des alternatives publique
// GET /alternative?closed_soft=1 : les alternatives d'un seul logiciel payant
export async function getAllAlternatives(req: Request, res: Response) {
    try {
        const limit = Number(req.query.limit || 10);
        const page = Number(req.query.page || 1);
        const onlyCurrent = req.query.only_current !== "false";

        const where: Prisma.alternativeWhereInput = {};
        if (req.query.closed_soft !== undefined) {
            const closedSoft = Number(req.query.closed_soft);
            if (!(Number.isInteger(closedSoft) && closedSoft > 0)) {
                res.status(400).send("closed_soft must be a positive integer");
                return;
            }
            where.closed_soft = closedSoft;
        }
        // retire de la liste, les liens qui touchent un logiciel pas encore validé ou une ancienne version
        if (onlyCurrent) {
            where.software_alternative_closed_softTosoftware = { is_current: true };
            where.software_alternative_alternativeTosoftware = { is_current: true };
        }

        const alternatives = await prisma.alternative.findMany({
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { id: "asc" },
            where: where,
            include: {
                software_alternative_closed_softTosoftware: softwareInfo,
                software_alternative_alternativeTosoftware: softwareInfo
            }
        });
        if (alternatives.length === 0) {
            res.status(404).send("No more alternatives");
            return;
        }
        res.status(200).json(alternatives);
    } catch (e) {
        console.error(e);
        res.sendStatus(500);
    }
}

// GET /alternative/:id : un lien (public)
// Cherche dans la db le lien don l'id est dans l'url.avec l'infos des deux logiciels
export async function getAlternativeById(req: Request, res: Response) {
    try {
        const alternative = await prisma.alternative.findUnique({
            where: { id: Number(req.params.id) },
            include: {
                software_alternative_closed_softTosoftware: softwareInfo,
                software_alternative_alternativeTosoftware: softwareInfo
            }
        });
        if (!alternative) {
            res.sendStatus(404); // n'existe pas
            return;
        }
        res.status(200).json(alternative);
    } catch (e) {
        console.error(e);
        res.sendStatus(500);
    }
}

// POST /alternative : creation (admin)
// vérifie avec chekLink que les deux logiciels respectent la regle (payant et open source), puis creer le lien en bd
export async function createAlternative(req: Request, res: Response) {
    try {
        const { closed_soft, alternative } = req.body as { closed_soft: number; alternative: number };

        const error = await checkLink(closed_soft, alternative);
        if (error) {
            res.status(400).send(error); // regles pas respecter
            return;
        }

        const id = await prisma.alternative.create({
            data: { closed_soft, alternative },
            select: { id: true }
        });
        res.status(201).json(id); // renvoie id
    } catch (e) {
        console.error(e);
        res.sendStatus(500);
    }
}

// PATCH /alternative/:id : modification (admin)
//
export async function updateAlternative(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);
        const body = req.body as { closed_soft?: number; alternative?: number };

        // rien a changer
        if (body.closed_soft === undefined && body.alternative === undefined) {
            res.status(400).send("closed_soft or alternative is required");
            return;
        }

        const current = await prisma.alternative.findUnique({ where: { id } });
        if (!current) {
            res.sendStatus(404);
            return;
        }

        // on garde ancienne valeur de ce qui n'a pas ete envoye
        const closed_soft = body.closed_soft ?? current.closed_soft;
        const alternative = body.alternative ?? current.alternative;

        const error = await checkLink(closed_soft, alternative); // verifie avec checkLink
        if (error) {
            res.status(400).send(error);
            return;
        }

        await prisma.alternative.update({  // met a jour le lien
            where: { id },
            data: { closed_soft, alternative }
        });
        res.sendStatus(204);
    } catch (e) {
        console.error(e);
        res.sendStatus(500);
    }
}

// DELETE /alternative/:id : supprime le lien (404 s'il n'existe pas ) puis le supprime pas le logiciel
export async function deleteAlternative(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        const exists = await prisma.alternative.findUnique({ where: { id } });
        if (!exists) {
            res.sendStatus(404);
            return;
        }

        await prisma.alternative.delete({ where: { id } });
        res.sendStatus(204);
    } catch (e) {
        console.error(e);
        res.sendStatus(500);
    }
}

// elle charge les deux logiciels et renvoei msg erreur s'il manque un des deux.
// ex: si le 1 n'est pas payant ou si le 2 n'est pas open source => ne renvoie rien.
async function checkLink(closed_soft: number, alternative: number) {
    const closed = await prisma.software.findUnique({ where: { id: closed_soft } });
    const open = await prisma.software.findUnique({ where: { id: alternative } });

    if (!closed || !open) {
        return "Software not found";
    }
    if (closed.is_open) {
        return "closed_soft must be a closed-source software";
    }
    if (!open.is_open) {
        return "alternative must be an open-source software";
    }
}
