import prisma from "../database/ORM.ts";
import { cryptUtil } from "../utils/hashing.ts";
import { Prisma } from "../generated/prisma/client.ts";

import type { Request, Response } from "express";
import type { userUpdateInput as UserUpdateInput } from "../generated/prisma/models.ts";
import { readImage } from "./software.ts";


/**
 * @openapi
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           minimum: 1
 *           example: 5
 *         name:
 *           type: string
 *           example: John Doe
 *         score:
 *           type: integer
 *           example: 65
 *         role:
 *           type: string
 *           example: moderator
 *         profile_picture_path:
 *           type: string
 *           nullable: true
 *
 *   responses:
 *     UserResponse:
 *       description: User data
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/User"
 *
 *     UserNotFound:
 *       description: User not found.
 */
export const getUserById = async ( req: Request, res: Response): Promise<void> => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: Number(req.params.id),
            },
            select: {
                id: true,
                name: true,
                score: true,
                role: true,
                profile_picture_path: true,
            },
        });

        if (!user) {
            res.sendStatus(404);
            return;
        }

        res.status(200).json(user);
    } catch (error) {
        console.log(error)
        res.sendStatus(500)
    }
};

export const getMe = async (req: Request, res: Response) : Promise<void> => {
    if(!req.session){
        res.sendStatus(401);
        return
    }else{
        try{
            const user = await prisma.user.findUnique({
                where: {
                    id: req.session.id
                },
                select: {
                    id: true,
                    name: true,
                    score: true,
                    role: true,
                    profile_picture_path: true,
                },
            })
            if(!user){
                res.sendStatus(404);
            }else{
                res.status(200).json(user);
            }

        }catch(error){
            res.sendStatus(500);
        }
    }

}


/**
 * @openapi
 * components:
 *   schemas:
 *     Pagination:
 *       type: object
 *       required: [page, limit, total, totalPages]
 *       properties:
 *         page:
 *           type: integer
 *           minimum: 1
 *           example: 1
 *         limit:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           example: 10
 *         total:
 *           type: integer
 *           minimum: 0
 *           description: Total number of items across all pages.
 *           example: 42
 *         totalPages:
 *           type: integer
 *           minimum: 0
 *           description: Total number of pages.
 *           example: 5
 *
 *   responses:
 *     UserListResponse:
 *       description: A paginated list of users.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [data, pagination]
 *             properties:
 *               data:
 *                 type: array
 *                 items:
 *                   $ref: "#/components/schemas/User"
 *               pagination:
 *                 $ref: "#/components/schemas/Pagination"
 *               
 *
 */
export const getAllUsers = async (req: Request, res: Response) : Promise<void> => {
     try {

        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);
        const searchedName = String(req.query.searchedName || "")

        const skip = (page - 1) * limit;

         const where : Prisma.userWhereInput = searchedName ? 
            {
                name: {
                    contains: searchedName.trim(),
                    mode: "insensitive",
                }
            } 
            : {}

        const users = await prisma.user.findMany({
            skip,
            take: limit,
            orderBy: {
                id: "asc",
            },
            where,
            select: {
                id: true,
                name: true,
                score: true,
                role: true,
                profile_picture_path: true,
            },
        });

        const total = await prisma.user.count({where});

        res.status(200).json({
            data: users,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
}


/**
 * @openapi
 * components:
 *   responses:
 *     UserCreatedResponse:
 *       description: User account successfully created.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id]
 *             properties:
 *               id:
 *                 type: integer
 *                 description: Identifier of the newly created user.
 *                 example: 5
 */
export const addUser = async ( req: Request, res: Response ): Promise<void> => {
    try {
        const { name, password } = req.body;
        const password_hash = await cryptUtil.hash(password);

        const user = await prisma.user.create({
            data: {
                name,
                score: 0,
                role: "user",
                password_hash,
            },
            select: {
                id: true,
            },
        });

        res.status(201).json(user);
    } catch (error) {
        res.sendStatus(500);
    }
};


/**
 * @openapi
 * components:
 *   responses:
 *     UserNameConflict:
 *       description: Another user already uses this name.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 */
export const updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
        if(!req.session) {
            res.sendStatus(401)
            return
        }

        const id = req.route.path === "/me" ? req.session.id : Number(req.params.id);
        const { name, profile_picture_path } = req.body;
        const data: UserUpdateInput = {};

        if (name) {
            data.name = name;
        }

        // Can be null
        if (profile_picture_path !== undefined) {
            data.profile_picture_path = profile_picture_path;
        }

        const user = await prisma.user.update({
            where: {
                id: id,
            },
            data,
            select: {
                id: true,
                name: true,
                score: true,
                role: true,
                profile_picture_path: true,
            }
        });

        res.status(200).json(user);
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === "P2025") {
                res.sendStatus(404);
                return;
            }

            if (error.code === "P2002") {
                res.status(409).json({
                    message: "'name' already exists, choose antoher unique 'name'.",
                });
                return;
            }
        }
        console.error(error);
        res.sendStatus(500);
    }
};


/**
 * @openapi
 * components:
 *   responses:
 *     UserDeletedResponse:
 *       description: User successfully deleted.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, name, score, role]
 *             properties:
 *               id:
 *                 type: integer
 *               name:
 *                 type: string
 *               score:
 *                 type: integer
 *               role:
 *                 type: string
 *
 *     UserDeletionConflict:
 *       description: The protected system account cannot be deleted.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 */
export const deleteUser = async (req: Request, res: Response): Promise<void> => {
    if(!req.session){
        res.sendStatus(401);
        return
    }
    const id = req.route.path === "/me" ? req.session.id : req.params.id;

    try {
        const userId = Number(id);
        const DELETED_USER_ID = 1;

        if (userId === DELETED_USER_ID) {
            res.status(409).json({
                message: "Protected account.",
            });
            return;
        }

        const deletedUser = await prisma.$transaction(async (tx) => {
                await tx.software.updateMany({
                    where: {
                        last_modified_by: userId,
                    },
                    data: {
                        last_modified_by: DELETED_USER_ID,
                    },
                });

                await tx.review.updateMany({
                    where: {
                        user: userId,
                    },
                    data: {
                        user: DELETED_USER_ID,
                    },
                });

                return tx.user.delete({
                    where: {
                        id: userId,
                    },
                    select: {
                        id: true,
                        name: true,
                        score: true,
                        role: true,
                    },
                });
            });
            
            if(deletedUser){
                res.status(200).json(deletedUser);
            }else{
                res.sendStatus(404);
            }
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};


/**
 * @openapi
 * components:
 *   responses:
 *     UserRoleUpdatedResponse:
 *       description: User role updated. If the requested role is already assigned, the current user data is returned unchanged.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [id, name, score, role]
 *             properties:
 *               id:
 *                 type: integer
 *               name:
 *                 type: string
 *               score:
 *                 type: integer
 *               role:
 *                 type: string
 *                 enum: 
 *                   - user
 *                   - moderator
 *                   - administrator
 *
 *     UserRoleConflict:
 *       description: The target is the protected system account, or the user's score is insufficient for the requested promotion.
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 */
export const updateUserRole = async (req: Request, res: Response, ): Promise<void> => {
    const SCORE_MIN_MODERATOR = 50;
    const SCORE_MIN_ADMIN = 100;

    if (!req.session) {
        res.sendStatus(401);
        return;
    }

    try {
        const promoterId = req.session.id
        const promoter = await prisma.user.findUnique({
            where: { id: promoterId},
            select: { role: true },
        });

        if (!promoter) {
            res.sendStatus(401);
            return;
        }

        if (promoter.role !== "admin" && promoter.role !== "moderator") {
            res.sendStatus(403);
            return;
        }

        const id = Number(req.params.id);
        const targetedRole = req.body.role;
        const DELETED_USER_ID = 1;

        if (id === DELETED_USER_ID) {
            res.status(409).json({
                message: "Le compte DELETED est protégé.",
            });
            return;
        }

        const promotedUser = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                score: true,
                role: true,
            },
        });

        if(!promotedUser){
            res.sendStatus(404);
            return;
        }

       if(
            (promotedUser.role !== "user") &&
            (promotedUser.role !== "moderator") &&
            (promotedUser.role !== "admin")
        ){
            console.error("Invalid role in DB :", promotedUser.role);
            res.sendStatus(500);
            return;
        }

        if (promotedUser.role === targetedRole) {
            res.status(200).json(promotedUser);
            return;
        }

        // isPromotion = true => score involved.
        const isPromotion =
            (promotedUser.role === "user" &&
                (targetedRole === "moderator" || targetedRole === "admin")) ||
            (promotedUser.role === "moderator" && targetedRole === "admin");

        const minimumScore = targetedRole === "admin" ? SCORE_MIN_ADMIN : SCORE_MIN_MODERATOR;

        if (isPromotion && promotedUser.score < minimumScore) {
            res.status(409).json({
                message: `Score too low. Minimum score :  ${minimumScore} points.`,
            });
            return;
        }

        const updatedUser = await prisma.user.update({
            where: {
                id,
            },
            data: { role: targetedRole },
            select: {
                id: true,
                name: true,
                score: true,
                role: true,
            },
        });

        res.status(200).json(updatedUser);
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
};

export const getUserHistory = async (req: Request, res: Response) : Promise<void> => {
    try {
        if(!req.session){
            res.sendStatus(403);
            return
        }
        const id = req.route.path === "/me/history" ? req.session.id : req.params.id; 
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);

        const skip = (page - 1) * limit;

        const userHistory = await prisma.history.findMany({
            skip,
            take: limit,
            orderBy: {
                timestamp: "asc",
            },
            where:{
                user: Number(id)
            },select: {
                id: true,
                timestamp: true,
                software_history_softwareTosoftware: {
                    select: {
                        id: true,
                        name: true,
                        logo_path: true,
                        is_open: true,
                        short_description:true
                    }
                }
            }
        });

        const total = await prisma.history.count({
            where:{
                user: Number(id)
            }
        });

        res.status(200).json({
            data: userHistory,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
}

export const getHistory = async (req: Request, res: Response) : Promise<void> => {
     try {

        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);
        const searchedName = String(req.query.searchedName || "").trim();

        const skip = (page - 1) * limit;

        const where : Prisma.historyWhereInput = searchedName ? 
            {user_history_userTouser:
                {
                    name: {
                        contains: searchedName,
                        mode: "insensitive",
                    }
                }
            }
            : {};

        where.software_history_softwareTosoftware = {
            is_current:true,
            is_validated:true,
        }

        const fullHistory = await prisma.history.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
                timestamp: "desc",
            },
            select: {
                id: true,
                timestamp: true,
                user_history_userTouser:{
                    select:{
                        id:true,
                        name: true,
                        role: true,
                        score:true,
                    },
                },
                software_history_softwareTosoftware: {
                    select:{
                        id:true,
                        name:true,
                        logo_path:true,
                        is_open: true,
                        short_description: true,
                    }
                }
            },
        });

        const total = await prisma.history.count({where});
        
        const formattedHistory = [];

        for(const entry of fullHistory){
            const software = entry.software_history_softwareTosoftware;
            const logoBase64 = await readImage(software.logo_path);

            formattedHistory.push({
                ...entry,
                software_history_softwareTosoftware: {
                ...software,
                logo: logoBase64,
                },
            });
        }

        res.status(200).json({
            data: {history: formattedHistory},
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error(error);
        res.sendStatus(500);
    }
}

export const addHistory = async (req: Request, res: Response) : Promise<void> => {
	try {
		const userId = req.session?.id;

		if (!userId) {
			res.sendStatus(401);
			return;
		}

		const { softwareId } = req.body;

		const software = await prisma.software.findFirst({
			where: {
				id: softwareId,
				is_current: true,
				is_validated: true,
			},
			select: {
				id: true,
			},
		});

		if (!software) {
			res.status(404).json({
				message: "This software is not available.",
			});
			return;
		}

		const history = await prisma.history.create({
			data: {
				user: userId,
				software: software.id,
				timestamp: new Date(),
			},
		});

		res.status(201).json(history);
	} catch (error) {
		console.error(error);
		res.sendStatus(500);
	}
};

export const deleteHistoryItem = async (req: Request, res: Response) : Promise<void> => {
	try {
		const userId = req.session?.id;

		if (!userId) {
			res.sendStatus(401);
			return;
		}

		const historyId = Number(req.params.id);

		const result = await prisma.history.deleteMany({
			where: {
				id: historyId,
				user: userId,
			},
		});

		if (result.count === 0) {
			res.status(404).json({
				message: "This history entry could not be found.",
			});
			return;
		}

		res.sendStatus(204);
	} catch (error) {
		console.error(error);
		res.sendStatus(500);
	}
};

export const clearHistory = async (req: Request, res: Response) : Promise<void> => {
	try {
		const userId = req.session?.id;

		if (!userId) {
			res.sendStatus(401);
			return;
		}

		await prisma.history.deleteMany({
			where: {
				user: userId,
			},
		});

		res.sendStatus(204)
	} catch (error) {
		console.error(error);
		res.sendStatus(500);
	}
};