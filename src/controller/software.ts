import { type Response, type Request } from "express";
import prisma from "../database/ORM.js";
import { type software as Software } from "../generated/prisma/client.js";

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

export async function createSoftware(req: Request, res: Response) {
  try {
    if (!req.session) {
      throw Error("Not identified");
    }
    const softwareDraft:Pick<Software, "short_description" | "is_open" | "long_description" | "name" > = req.body;
    const imagesPath:Pick<Software, "picture_path" | "screenshot_1_path" | "screenshot_2_path" | "screenshot_3_path"> = saveImages();
    const id = await prisma.software.create({
      data: { ...softwareDraft, ...imagesPath, last_modified_by: req.session.id },
      select: {
        id: true
      }
    });
    res.status(201).json(id);
  } catch (e) {
    console.error(e);
    res.sendStatus(500);
  }
}

export async function updateSoftware(req: Request, res: Response) {
  try {
    if (!req.session) {
      throw Error("Not identified");
    }
    // req.session = {id: 1, role:"user"}; // for debug
    const softwareDraft:Partial<Pick<Software, "name" | "long_description" | "short_description" | "is_open">> = req.body;
    await prisma.software.update({
      data: { ...softwareDraft, last_modified_by: req.session.id },
      where: {
        id: Number(req.params.id)
      }
    });
    res.sendStatus(204);
  } catch (e) {
    console.error(e);
    res.sendStatus(500);
  }
}

function saveImages():
    Pick<Software, "picture_path" | "screenshot_1_path" | "screenshot_2_path" | "screenshot_3_path"> {
  throw Error("Image saving is not implemented yet");
}
