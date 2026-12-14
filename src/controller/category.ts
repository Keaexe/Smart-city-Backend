import { type Request, type Response } from "express";
import { readFile, unlink } from "node:fs/promises";
import prisma from "../database/ORM.ts";
import { mimeTypeFromPath } from "../utils/imageTypes.ts";

// GET /category : liste paginee des catégories
// recupere la liste de categorie enregistrees dans la bd avec une pagination
export async function getAllCategories(req: Request, res: Response) {
    try {// nb de categorie afficher par page valeur defaut de 10
        const limit = Number(req.query.limit || 10);
        const page = Number(req.query.page || 1);

        // utilise prisma pour recuperer les categorie dans db, ignore resultats precedents en limitant le nb de resultat
        const categories = await prisma.category.findMany({
            skip: (page - 1) * limit,
            take: limit,
            orderBy: { id: "asc" } // classe par id croissant
        });
        if (categories.length === 0) {
            res.status(404).send("Aucune autre catégorie disponible");
            return; // on verifie si categorie trouvee, si liste vide erreur 404 (aucune trouvee)
        }

        // On parcourt toutes les categories récuperee pour remplacer le chemin par image elle-meme (le chemin de l'icône par l'image elle-même)
        const result = await Promise.all(
            categories.map(async ({ icon_path, ...fields }) => ({ ...fields, icon: await readImage(icon_path) }))
        );
        res.status(200).json(result); // categorie recuperer requete reussi
    } catch (e) {
        console.error("Erreur lors de la recuperation des categories",e);
        res.sendStatus(500); // on catch les eventuelles erreurs survenues quand on recupere les categorie. Renvoi erreur serveur 500
    }
}

// GET /category/:id : recupere une seule catégorie à partir de son identifiant qui est dans l'url
export async function getCategoryById(req: Request, res: Response) {
    try { // on utilise prisma pour recherhcer dans la db la categorie correspondant a l'id
        const category = await prisma.category.findUnique({
            where: { id: Number(req.params.id) }
        });
        if (!category) {  // on verifie si la categorie existe si pas envoie erreur 404
            res.sendStatus(404);
            return;
        }
        const { icon_path, ...fields } = category; // recupration des infos de la categorie en separant le chemin et remplace ce chemin par l'image
        res.status(200).json({ ...fields, icon: await readImage(icon_path) });
    } catch (e) {  //on catch les eventuels erreur, erreur serveur 500
        console.error("Erreur lors de la recuperation des categories",e);
        res.sendStatus(500);
    }
}

// POST /category : creation une categorie (admin)
// fonction permettant a l'admin d'ajouter une nouvelle categorie dans la db
export async function createCategory(req: Request, res: Response) {
    try {
        const iconPath = getIconPath(req); // recupere le chemin du fichier image
        if (!iconPath) {
            res.status(400).send("L'image de l'icone est obligatoire");
            return;
        }
        const { name } = req.body as { name: string };

        const id = await prisma.category.create({
            data: { name, icon_path: iconPath },
            select: { id: true }
        });
        res.status(201).json(id);
    } catch (e) {
        console.error("Erreur lors de la création de la catégorie :",e);
        res.sendStatus(500);
    }
}

// PATCH /category/:id : modification une categorie (admin)
export async function updateCategory(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);
        const { name } = req.body as { name?: string };
        const iconPath = getIconPath(req);

        // aucune modification à effectuer
        if (name === undefined && !iconPath) {
            res.status(400).send("Le nom de l'icone est obliglatoire");
            return;
        }

        const old = await prisma.category.findUnique({ where: { id }, select: { icon_path: true } });
        if (!old) {
            res.sendStatus(404);
            return;
        }

        await prisma.category.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(iconPath && { icon_path: iconPath })
            }
        });

        // supprime ancienne icone remplace la nouvelle
        if (iconPath) {
            unlink(old.icon_path).catch((e) => console.error(`Impossible de supprimer l'acncienne icone ${old.icon_path} :`, e));
        }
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

        const category = await prisma.category.findUnique({ where: { id }, select: { icon_path: true } });
        if (!category) {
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
        unlink(category.icon_path).catch((e) => console.error(`Impossible de supprimer l'icône ${category.icon_path}:`, e)); // on supprime le fichier image associé a la categorie
        res.sendStatus(204); //confirmation
    } catch (e) {
        console.error("Erreur lors de la suppression de la catégorie :",e);
        res.sendStatus(500);
    }
}

// enregistrement du fichier(Multer)
// recupere le chemin de l'image enregistre dans le fichier envoyé avec la requete, en retournant undefined si pas icone fournie
function getIconPath(req: Request): string | undefined {
    const files = req.files as Record<string, Express.Multer.File[]> | undefined;
    return files?.icon?.[0]?.path;
}

// retourne null si le fichier est introuvable
//
async function readImage(path: string): Promise<string | null> {
    try {
        const data = await readFile(path);
        return `data:${mimeTypeFromPath(path)};base64,${data.toString("base64")}`; // conversion de l'image
    } catch (e) {
        console.error(`Impossible de lire l'image ${path} :`, e);
        return null;
    }
}