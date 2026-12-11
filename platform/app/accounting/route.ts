import { siteResponse } from "@/lib/site-response";
export const dynamic = "force-dynamic";
export async function GET(req: Request) { return siteResponse(req, undefined, "accounting"); }
