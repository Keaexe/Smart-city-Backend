import { type Response, type Request } from "express";
import { readFile } from "node:fs/promises";
import prisma from "../database/ORM.js";
import { mimeTypeFromPath } from "../utils/imageTypes.ts";
import { type software as Software } from "../generated/prisma/client.js";

export async function getSoftwareByID(req: Request, res: Response) {
  try {
    const software = await prisma.software.findUnique({
      where: {
        id: Number(req.params.id)
      }
    })
    if (!software) {
      res.sendStatus(404);
      return;
    }
    const { picture_path, screenshot_1_path, screenshot_2_path, screenshot_3_path, ...fields } = software;
    const [picture, screenshot_1, screenshot_2, screenshot_3] = await Promise.all(
      [picture_path, screenshot_1_path, screenshot_2_path, screenshot_3_path].map(readImage)
    );
    res.status(200).json({ ...fields, picture, screenshot_1, screenshot_2, screenshot_3 });
  } catch (e) {
    console.error(e);
    res.sendStatus(500);
  }
}

export async function getAllSoftware(req: Request, res: Response) {
  try {
    const limit = Number(req.query.limit ?? 10);
    const page = Number(req.query.page ?? 1);
    const onlyCurrent = req.query.only_current !== "false";

    let where:{is_current?:boolean, is_open?:boolean} = {};
    if (req.query.open === "false") {
      where.is_open = false;
    } else if (req.query.open === "true") {
      where.is_open = true;
    }
    if (onlyCurrent) {
      where.is_current = true;
    }

    const skip = (page - 1) * limit;
    const software = await prisma.software.findMany({
      skip: skip,
      orderBy: {
        id: "asc"
      },
      take: limit,
      where: where,
      omit: {
        picture_path: true,
        screenshot_1_path: true,
        screenshot_2_path: true,
        screenshot_3_path: true
      }
    });
    res.status(200).json(software);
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
    const softwareDraft = req.val as Pick<Software, "short_description" | "is_open" | "long_description" | "name">;
    const imagesPath = getImagesPath(req);
    if (!imagesPath) {
      res.status(400).send("picture, screenshot_1, screenshot_2 and screenshot_3 images are required");
      return;
    }
    const id = await prisma.software.create({
      data: {
        ...softwareDraft,
        ...imagesPath,
        last_modified_by: req.session.id,
        is_current: req.session.role !== "user" && (req.val as Software).is_current
      },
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
    const softwareDraft = req.val as Partial<Pick<Software, "name" | "long_description" | "short_description" | "is_open">>;
    await prisma.software.update({
      data: {
        ...softwareDraft,
        last_modified_by: req.session.id,
        is_current: req.session.role !== "user" && (req.val as Software).is_current
      },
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

type ImagesPath = Pick<Software, "picture_path" | "screenshot_1_path" | "screenshot_2_path" | "screenshot_3_path">;

// multer already saved the files on disk, getting their path's
function getImagesPath(req: Request): ImagesPath | undefined {
  const images = req.files as Record<string, Express.Multer.File[]> | undefined; // an obj of array of files or undefined
  const picture = images?.picture?.[0];
  const screenshot1 = images?.screenshot_1?.[0];
  const screenshot2 = images?.screenshot_2?.[0];
  const screenshot3 = images?.screenshot_3?.[0];
  if (!picture || !screenshot1 || !screenshot2 || !screenshot3) {
    return undefined;
  }
  return {
    picture_path: picture.path,
    screenshot_1_path: screenshot1.path,
    screenshot_2_path: screenshot2.path,
    screenshot_3_path: screenshot3.path
  };
}

// read an image from disk and return it as a data URL, usable directly in <img src="...">
// returns null if the file is missing (e.g. seeded rows with fake paths)
async function readImage(path: string): Promise<string | null> {
  try {
    const data = await readFile(path);
    return `data:${mimeTypeFromPath(path)};base64,${data.toString("base64")}`;
  } catch (e) {
    console.error(`could not read image ${path}`, e);
    return null;
  }
}
