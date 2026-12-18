import type { Request } from "express";


export function imageUrl(req: Request, path: string): string {
    const clean = path.replace(/\\/g, "/").replace(/^\//, "");
    return `${req.protocol}://${req.get("host")}/${clean}`;
}