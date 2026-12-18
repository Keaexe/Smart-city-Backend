import { type Response, type Request } from "express";
import { unlink } from "node:fs/promises";
import prisma from "../database/ORM.js";
import { Prisma, type software_draft as SoftwareDraft } from "../generated/prisma/client.js";
import type { Authentication } from "../types/customTypes.ts";
import { readImage } from "../utils/images.ts";

type ImagesPath = Pick<SoftwareDraft, "logo_path" | "screenshot_1_path" | "screenshot_2_path" | "screenshot_3_path">;
type DraftContent = Pick<SoftwareDraft, "name" | "short_description" | "long_description" | "is_open"> & ImagesPath;

const IMAGE_FIELDS = ["logo", "screenshot_1", "screenshot_2", "screenshot_3"] as const;
const IMAGE_PATHS = ["logo_path", "screenshot_1_path", "screenshot_2_path", "screenshot_3_path"] as const;

export async function getSoftwareByID(req: Request, res: Response) {
  try {
    const software = await prisma.software.findUnique({
      where: { id: Number(req.params.id) },
      include: { software_draft_software_current_draftTosoftware_draft: true }
    });
    if (!software) {
      res.sendStatus(404);
      return;
    }
    const { id: draftId, software: _software, ...draft } = software.software_draft_software_current_draftTosoftware_draft;
    res.status(200).json({ id: software.id, current_draft: draftId, is_current: true, ...(await withImages(draft)) });

    if (req.session) {
      await prisma.history.create({
        data: {
          user: req.session.id,
          software: software.id,
          timestamp: new Date()
        }
      });
    }
  } catch (e) {
    console.error(e);
    res.sendStatus(500);
  }
}

export async function getDraftByID(req: Request, res: Response) {
  try {
    const draft = await prisma.software_draft.findUnique({
      where: { id: Number(req.params.id) },
      include: { software_software_current_draftTosoftware_draft: { select: { id: true } } }
    });
    if (!draft) {
      res.sendStatus(404);
      return;
    }
    const { software_software_current_draftTosoftware_draft: currentOf, ...fields } = draft;
    res.status(200).json({ ...(await withImages(fields)), is_current: currentOf !== null });
  } catch (e) {
    console.error(e);
    res.sendStatus(500);
  }
}

// only the current drafts, or every draft with ?only_current=false
export async function searchSoftware(req: Request, res: Response) {
  try {
    const limit = Number(req.query.limit || 10);
    const page = Number(req.query.page || 1);

    const where: Prisma.software_draftWhereInput = {};
    if (req.query.only_current !== "false") {
      where.software_software_current_draftTosoftware_draft = { isNot: null };
    }
    if ((typeof req.query.name) === "string") {
      where.name = { contains: req.query.name.trim(), mode: "insensitive" };
    }
    if (req.query.open === "false") {
      where.is_open = false;
    } else if (req.query.open === "true") {
      where.is_open = true;
    }

    const drafts = await prisma.software_draft.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: "asc" },
      where,
      select: { id: true, software: true, name: true, short_description: true }
    });
    if (drafts.length === 0) {
      res.status(404).send("No more software");
      return;
    }
    res.status(200).json(drafts);
  } catch (e) {
    console.error(e);
    res.sendStatus(500);
  }
}

// with `software`: missing fields and images are copied from its current draft
export async function createDraft(req: Request, res: Response) {
  try {
    if (!req.session) {
      res.sendStatus(401);
      return;
    }
    const { software: softwareId, ...fields } = req.val as Partial<DraftContent> & { software?: number };

    let base: SoftwareDraft | undefined;
    if (softwareId !== undefined) {
      const software = await prisma.software.findUnique({
        where: { id: softwareId },
        include: { software_draft_software_current_draftTosoftware_draft: true }
      });
      if (!software) {
        res.status(404).send("The software to modify doesn't exist");
        return;
      }
      base = software.software_draft_software_current_draftTosoftware_draft;
    }

    const content: Partial<DraftContent> = {
      name: fields.name ?? base?.name,
      short_description: fields.short_description ?? base?.short_description,
      long_description: fields.long_description ?? base?.long_description,
      is_open: fields.is_open ?? base?.is_open,
      ...pick(base, IMAGE_PATHS),
      ...getNewImagesPath(req)
    };
    const missing = Object.entries(content).filter(([, value]) => value === undefined).map(([key]) => key);
    if (missing.length > 0) {
      res.status(400).send(`Missing fields for a new software: ${missing.join(", ")}`);
      return;
    }

    const validate = req.query.validate === "true";
    if (validate && req.session.role === "user") {
      res.status(403).send("Only a moderator or an admin can validate a draft");
      return;
    }

    const { id: userId } = req.session;
    const created = await prisma.$transaction(async (tx) => {
      const draft = await tx.software_draft.create({
        data: {
          ...(content as DraftContent),
          software: softwareId ?? null,
          created_by: userId,
          last_modified_by: userId
        },
        select: { id: true }
      });
      const software = validate ? await promoteDraft(tx, draft.id, softwareId ?? null) : softwareId ?? null;
      return { id: draft.id, software };
    });

    res.status(201).json(created);
  } catch (e) {
    console.error(e);
    res.sendStatus(500);
  }
}

export async function updateDraft(req: Request, res: Response) {
  try {
    if (!req.session) {
      res.sendStatus(401);
      return;
    }
    const id = Number(req.params.id);
    const draft = await prisma.software_draft.findUnique({ where: { id } });
    if (!draft) {
      res.sendStatus(404);
      return;
    }
    const forbidden = checkDraftOwnership(req.session, draft);
    if (forbidden) {
      res.status(403).send(forbidden);
      return;
    }
    const validate = req.query.validate === "true";
    if (validate && req.session.role === "user") {
      res.status(403).send("Only a moderator or an admin can validate a draft");
      return;
    }

    const fields = req.val as Partial<Pick<DraftContent, "name" | "long_description" | "short_description" | "is_open">>;
    const newImages = getNewImagesPath(req);
    const { id: userId } = req.session;

    await prisma.$transaction(async (tx) => {
      await tx.software_draft.update({
        where: { id },
        data: {
          ...fields,
          ...newImages,
          last_modified: new Date(),
          last_modified_by: userId
        }
      });
      if (validate) {
        await promoteDraft(tx, id, draft.software);
      }
    });
    res.sendStatus(204);

    await deleteImagesIfUnused((Object.keys(newImages) as (keyof ImagesPath)[]).map((key) => draft[key]));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) {
      res.sendStatus(500);
    }
  }
}

export async function deleteDraft(req: Request, res: Response) {
  try {
    if (!req.session) {
      res.sendStatus(401);
      return;
    }
    const id = Number(req.params.id);
    const draft = await prisma.software_draft.findUnique({
      where: { id },
      include: { software_software_current_draftTosoftware_draft: { select: { id: true } } }
    });
    if (!draft) {
      res.sendStatus(404);
      return;
    }
    const forbidden = checkDraftOwnership(req.session, draft);
    if (forbidden) {
      res.status(403).send(forbidden);
      return;
    }
    if (draft.software_software_current_draftTosoftware_draft) {
      res.status(409).send("This draft is the current version of its software, validate another draft or delete the software");
      return;
    }

    await prisma.software_draft.delete({ where: { id } });
    res.sendStatus(204);

    await deleteImagesIfUnused(IMAGE_PATHS.map((key) => draft[key]));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) {
      res.sendStatus(500);
    }
  }
}

// also deletes its drafts, reviews, history, alternatives and categories
export async function deleteSoftware(req: Request, res: Response) {
  try {
    const id = Number(req.params.id);
    const software = await prisma.software.findUnique({ where: { id }, select: { current_draft: true } });
    if (!software) {
      res.sendStatus(404);
      return;
    }

    const drafts = await prisma.$transaction(async (tx) => {
      const drafts = await tx.software_draft.findMany({
        where: { OR: [{ software: id }, { id: software.current_draft }] },
        select: { id: true, logo_path: true, screenshot_1_path: true, screenshot_2_path: true, screenshot_3_path: true }
      });
      await tx.review.deleteMany({ where: { software: id } });
      await tx.history.deleteMany({ where: { software: id } });
      await tx.alternative.deleteMany({ where: { OR: [{ closed_soft: id }, { alternative: id }] } });
      await tx.software_category.deleteMany({ where: { software: id } });
      // software and software_draft reference each other: unlink the drafts before deleting the software
      await tx.software_draft.updateMany({ where: { software: id }, data: { software: null } });
      await tx.software.delete({ where: { id } });
      await tx.software_draft.deleteMany({ where: { id: { in: drafts.map((draft) => draft.id) } } });
      return drafts;
    });
    res.sendStatus(204);

    await deleteImagesIfUnused(drafts.flatMap((draft) => IMAGE_PATHS.map((key) => draft[key])));
  } catch (e) {
    console.error(e);
    if (!res.headersSent) {
      res.sendStatus(500);
    }
  }
}

// a user can only edit/delete their own drafts that haven't been validated yet
function checkDraftOwnership(session: Authentication, draft: SoftwareDraft): string | undefined {
  if (session.role !== "user") {
    return;
  }
  if (draft.created_by !== session.id) {
    return "Only the creator of the draft, a moderator or an admin can do this";
  }
  if (draft.is_validated) {
    return "This draft has already been validated, create a new draft to propose changes";
  }
}

// makes the draft the current version of its software, or creates the software
async function promoteDraft(tx: Prisma.TransactionClient, draftId: number, softwareId: number | null): Promise<number> {
  if (softwareId === null) {
    const software = await tx.software.create({ data: { current_draft: draftId }, select: { id: true } });
    softwareId = software.id;
  } else {
    await tx.software.update({ where: { id: softwareId }, data: { current_draft: draftId } });
  }
  await tx.software_draft.update({
    where: { id: draftId },
    data: { is_validated: true, software: softwareId }
  });
  return softwareId;
}

async function withImages<T extends ImagesPath>(draft: T) {
  const { logo_path, screenshot_1_path, screenshot_2_path, screenshot_3_path, ...fields } = draft;
  const [logo, screenshot_1, screenshot_2, screenshot_3] = await Promise.all(
    [logo_path, screenshot_1_path, screenshot_2_path, screenshot_3_path].map(readImage)
  );
  return { ...fields, logo, screenshot_1, screenshot_2, screenshot_3 };
}

// drafts of the same software share their images, seed images are reused by resetDB
async function deleteImagesIfUnused(paths: string[]) {
  for (const path of new Set(paths)) {
    if (path.startsWith("images/seed/")) {
      continue;
    }
    const used = await prisma.software_draft.count({
      where: { OR: IMAGE_PATHS.map((key) => ({ [key]: path })) }
    });
    if (used === 0) {
      unlink(path).catch((e) => console.error(`could not delete ${path}`, e));
    }
  }
}

function pick<T extends object, K extends keyof T>(obj: T | undefined, keys: readonly K[]): Partial<Pick<T, K>> {
  const result: Partial<Pick<T, K>> = {};
  for (const key of keys) {
    result[key] = obj?.[key];
  }
  return result;
}

function getNewImagesPath(req: Request): Partial<ImagesPath> {
  const images = req.files as Record<string, Express.Multer.File[]> | undefined;
  const paths: Partial<ImagesPath> = {};
  for (const field of IMAGE_FIELDS) {
    const file = images?.[field]?.[0];
    if (file) {
      paths[`${field}_path`] = file.path;
    }
  }
  return paths;
}
