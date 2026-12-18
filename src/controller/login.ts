import { type Request, type Response } from "express"
import prisma from "../database/ORM.ts";
import { cryptUtil } from "../utils/hashing.ts";
import {sign} from "../utils/jwt.ts"
import type { Authentication } from "../types/customTypes.ts";

export const login = async (req: Request, res: Response) : Promise<void> => {
    try{
         const {name, password} = req.body;

        if(!name || !password){
            res.sendStatus(400);
            return;
        }

        const user = await prisma.user.findUnique({
            where:{
                name : name
            }
        })

        if(!user){
            res.sendStatus(401);
            return
        }

        const isCorrectPassword = await cryptUtil.verify(user.password_hash, password);

        const {id, role} = user;

        if(role !== "user" &&
            role !== "moderator" &&
            role !== "admin"){
            res.sendStatus(500);
            return
        }
        
        if(isCorrectPassword){
            const payload : Authentication = {id, role}
            const token = sign(payload, {
                algorithm: "HS256",
                expiresIn: "72h"
            })

            res.status(200).json(token)
        }else{
            console.warn("Bad connection attempt for account :\n" +"ID : " + id + "\n" + "Username : " + user.name);
            res.sendStatus(401)
            return
        }

    }catch(error){
        console.error(error);
        res.sendStatus(500);
    }
    
}