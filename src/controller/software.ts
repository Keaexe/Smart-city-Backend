import { Response, Request } from "express";
import prisma from "../database/ORM.js";

export async function getSoftwareByID(req: Request, res: Response) {
  try {
    const software = await prisma.software.findUnique({
      where: {
        id: Number(req.params.id)
      }
    })
    if (software) {
      res.status(200).json(software);
    } else {
      res.sendStatus(404);
    }
  } catch (e) {
    console.error(e);
    res.sendStatus(500);
  }
}
