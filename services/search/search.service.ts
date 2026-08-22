import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

interface SearchRow{id:string;type:"MOVIE"|"SERIES"|"PERSON";slug:string;label:string;description:string|null;rank:number}

export async function searchCatalogue(query:string,limit:number){
  const rows=await db.$queryRaw<SearchRow[]>(Prisma.sql`
    WITH q AS (SELECT websearch_to_tsquery('simple', ${query}) AS query)
    SELECT * FROM (
      SELECT m.id, 'MOVIE'::text AS type, m.slug, m.title AS label, m."shortSynopsis" AS description,
        ts_rank(to_tsvector('simple', m.title || ' ' || coalesce(m.synopsis,'')), q.query) AS rank
      FROM "Movie" m, q WHERE m.status='PUBLISHED' AND m."deletedAt" IS NULL AND to_tsvector('simple', m.title || ' ' || coalesce(m.synopsis,'')) @@ q.query
      UNION ALL
      SELECT s.id, 'SERIES'::text, s.slug, s.title, s."shortSynopsis",
        ts_rank(to_tsvector('simple', s.title || ' ' || coalesce(s.synopsis,'')), q.query)
      FROM "Series" s, q WHERE s.status='PUBLISHED' AND s."deletedAt" IS NULL AND to_tsvector('simple', s.title || ' ' || coalesce(s.synopsis,'')) @@ q.query
      UNION ALL
      SELECT p.id, 'PERSON'::text, p.slug, p.name, p.biography,
        ts_rank(to_tsvector('simple', p.name || ' ' || coalesce(p.biography,'')), q.query)
      FROM "Person" p, q WHERE to_tsvector('simple', p.name || ' ' || coalesce(p.biography,'')) @@ q.query
    ) results ORDER BY rank DESC, label ASC LIMIT ${limit}
  `);
  return rows;
}

export async function searchSuggestions(query:string){const prefix=query.trim().split(/\s+/).map(term=>`${term}:*`).join(" & ");if(!prefix)return[];return db.$queryRaw<Array<{type:string;slug:string;label:string}>>(Prisma.sql`SELECT 'MOVIE'::text AS type, slug, title AS label FROM "Movie" WHERE status='PUBLISHED' AND to_tsvector('simple', title) @@ to_tsquery('simple', ${prefix}) UNION ALL SELECT 'SERIES'::text, slug, title FROM "Series" WHERE status='PUBLISHED' AND to_tsvector('simple', title) @@ to_tsquery('simple', ${prefix}) ORDER BY label LIMIT 8`)}
