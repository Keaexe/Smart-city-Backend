import { type Request, type Response } from "express";
import { unlink } from "node:fs/promises";
import prisma from "../database/ORM.ts";
import { imageUrl } from "../utils/imageUrl.ts";



/**
 * @openapi
 * components:
 *   schemas:
 *     Category:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           minimum: 1
 *           example: 5
 *         name:
 *           type: string
 *           example: Design
 *         icon:
 *           type: string
 *           nullable: true
 */

// GET /category : liste paginee des catégories
// recupere la liste de categorie enregistrees dans la bd avec une pagination
export async function getAllCategories(req: Request, res: Response) {
    try {// nb de categorie afficher par page valeur defaut de 10
        const limit = Number(req.query.limit || 10);
        const page = Number(req.query.page || 1);
        const skip = (page - 1) * limit;
        const name = typeof req.query.name === "string" ? req.query.name.trim() : "";

        // utilise prisma pour recuperer les categorie dans db, ignore resultats precedents en limitant le nb de resultat
        const categories = await prisma.category.findMany({
            where: name ? { name: { contains: name, mode: "insensitive" } } : {},
            skip,
            take: limit,
            orderBy: { id: "asc" } ,// classe par id croissant
            select: { id: true, name: true, icon_path: true }
        });
        if (categories.length === 0) {
            res.sendStatus(404);
            return;
        }
        // On parcourt toutes les categories récuperee pour remplacer le chemin par image elle-meme (le chemin de l'icône par l'image elle-même)

        res.status(200).json(categories.map(c => ({ id: c.id, name: c.name, icon: imageUrl(req, c.icon_path) })));
    } catch (e) {
        console.error("Erreur");
        res.sendStatus(500);
    }
}


/**
 * @openapi
 * components:
 *   responses:
 *     CategoryResponse:
 *       description: Category data
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/Category"
 *     CategoryNotFound:
 *       description: Category not found.
 */
// GET /category/:id : recupere une seule catégorie à partir de son identifiant qui est dans l'url
export async function getCategoryById(req: Request, res: Response) {
    try { // on utilise prisma pour recherhcer dans la db la categorie correspondant a l'id
        const category = await prisma.category.findUnique({
            where: { id: Number(req.params.id) },
            select: { id: true, name: true, icon_path: true }
        });
        if (!category) {  // on verifie si la categorie existe si pas envoie erreur 404
            res.sendStatus(404);
            return;
        }
        res.status(200).json({id: category.id, name: category.name, icon: imageUrl(req, category.icon_path) });
    } catch (e) {  //on catch les eventuels erreur, erreur serveur 500
        console.error("Erreur lors de la recuperation des categories",e);
        res.sendStatus(500);
    }
}

// POST /category : creation une categorie (admin)
// fonction permettant a l'admin d'ajouter une nouvelle categorie dans la db
export async function createCategory(req: Request, res: Response) {
    try {

        if (!req.file) {
            res.status(400).send("L'image de l'icone est obligatoire");
            return;
        }
        const created = await prisma.category.create({
            data: { name: req.body.name, icon_path: "images/" + req.file.filename },
            select: { id: true }
        });
        res.status(201).json(created);
    } catch (e) {
        console.error("Erreur lors de la création de la catégorie :",e);
        res.sendStatus(500);
    }
}

// PATCH /category/:id : modification une categorie (admin)
export async function updateCategory(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        const data: { name?: string; icon_path?: string } = {};
        if (req.body.name) data.name = req.body.name;
        if (req.file) data.icon_path = "images/" + req.file.filename;

        // aucune modification à effectuer
        if (Object.keys(data).length === 0) {
            res.status(400).send("Le nom de l'icone est obliglatoire");
            return;
        }

        const exists = await prisma.category.findUnique({ where: { id } });
        if (!exists) {
            res.sendStatus(404);
            return;
        }

       await prisma.category.update({where: {id},data});
        res.sendStatus(204);
    } catch (e) {
        console.error("Erreur lors de la modification de la catégorie :",e);
        res.sendStatus(500);
    }
}

// DELETE /category/:id : suppression une categorie (admin)
export async function deleteCategory(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        const exists = await prisma.category.findUnique({ where: { id  } });
        if (!exists) {
            res.sendStatus(404);
            return;
        }

        // Une catégorie encore utilisée par un logiciel ne peut pas etre supprimee (foreign key)
        const used = await prisma.software_category.count({ where: { category: id } });
        if (used > 0) {
            res.status(409).send("Cette catégorie est encore utilisée par un logiciel"); // erreur de conflit
            return;
        }

        await prisma.category.delete({ where: { id } }); // si aucun logiciel n'utilise la categorie, on la supprime de la bd avec prisma
        res.sendStatus(204); //confirmation
    } catch (e) {
        console.error("Erreur lors de la suppression de la catégorie :",e);
        res.sendStatus(500);
    }
}

