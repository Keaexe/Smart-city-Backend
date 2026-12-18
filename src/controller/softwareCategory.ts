import type { Request, Response } from "express";
import prisma from "../database/ORM.ts";
import { imageUrl } from "../utils/imageUrl.ts";

// GET /software/:id/category : les catégories d'un logiciel
export const getCategoriesOfSoftware = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = Number(req.params.id);

        const software = await prisma.software.findUnique({ where: { id } });
        if (!software) {
            res.sendStatus(404);
            return;
        }

        // on passe par la table de liaison software_category
        const links = await prisma.software_category.findMany({
            where: { software: id },
            include: {
                category_software_category_categoryTocategory: {
                    select: { id: true, name: true, icon_path: true }
                }
            }
        });

        res.status(200).json(links.map(link => {
            const category = link.category_software_category_categoryTocategory;
            return { id: category.id, name: category.name, icon: imageUrl(req, category.icon_path) };
        }));
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};

// PUT /software/:id/category : remplace toutes les catégories du logiciel
// body : { "categories": [1, 3] }
export const setCategoriesOfSoftware = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = Number(req.params.id);
        const categories: number[] = req.body.categories;

        const software = await prisma.software.findUnique({ where: { id } });
        if (!software) {
            res.sendStatus(404);
            return;
        }

        // toutes les catégories demandées doivent exister
        const found = await prisma.category.count({ where: { id: { in: categories } } });
        if (found !== categories.length) {
            res.status(400).send("Une des catégories n'existe pas.");
            return;
        }

        // une transaction : soit tout est fait, soit rien
        // (on efface les anciens liens puis on crée les nouveaux)
        await prisma.$transaction([
            prisma.software_category.deleteMany({ where: { software: id } }),
            prisma.software_category.createMany({
                data: categories.map(category => ({ software: id, category }))
            })
        ]);

        res.sendStatus(204);
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};

// GET /category/:id/software : les logiciels d'une catégorie
export const getSoftwareOfCategory = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = Number(req.params.id);

        const category = await prisma.category.findUnique({ where: { id } });
        if (!category) {
            res.sendStatus(404);
            return;
        }

        const links = await prisma.software_category.findMany({
            where: { category: id },
            include: {
                software_software_category_softwareTosoftware: {
                    select: { id: true, name: true, short_description: true, is_open: true }
                }
            }
        });

        res.status(200).json(links.map(link => link.software_software_category_softwareTosoftware));
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};