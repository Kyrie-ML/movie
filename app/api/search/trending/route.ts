import { handleApi } from "@/lib/api/response";
import { db } from "@/lib/db";

export async function GET() {
  return handleApi(async () => {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const rows = await db.searchEvent.groupBy({
      by: ["query"], where: { searchedAt: { gte: since } }, _count: { query: true }, orderBy: { _count: { query: "desc" } }, take: 10,
    });
    return rows.map((row) => ({ query: row.query, searches: row._count.query }));
  });
}
