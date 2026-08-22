import { z } from "zod";
import { handleApi, parseJson } from "@/lib/api/response";
import { requireUser } from "@/lib/auth/context";
import { getAccount, requestAccountDeletion, updateAccount } from "@/services/account/account.service";

const updateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  phone: z.string().trim().min(7).max(30).nullable().optional(),
}).refine((value) => Object.keys(value).length > 0, "At least one field is required.");

export async function GET() {
  return handleApi(async () => getAccount((await requireUser()).userId));
}

export async function PATCH(request: Request) {
  return handleApi(async () => updateAccount((await requireUser()).userId, await parseJson(request, updateSchema)));
}

export async function DELETE() {
  return handleApi(async () => requestAccountDeletion((await requireUser()).userId));
}
