import { Response } from "express";
import { software as Software} from "../../generated/prisma/client.js";
import prisma from "../database/ORM.js";
import { ValRequest } from "../database/ORM.js";

type SoftwareID = Pick<Software, "id">;
export async function getSoftwareByID(req: ValRequest<SoftwareID>, res: Response) {
  try {
    const software = await prisma.software.findUnique({
      where: {
        id: req.val.id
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
