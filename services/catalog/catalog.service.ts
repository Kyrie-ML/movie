import "server-only";
import { ContentStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { Errors } from "@/lib/api/errors";
import type { CursorPage } from "@/types/api";

export interface CatalogQuery { cursor?:string; limit:number; genre?:string; country?:string; language?:string; year?:number }

const movieSelect=Prisma.validator<Prisma.MovieSelect>()({id:true,slug:true,title:true,shortSynopsis:true,releaseYear:true,runtimeSeconds:true,maturityRating:true,maturityLevel:true,status:true,posterAsset:{select:{publicUrl:true}},backdropAsset:{select:{publicUrl:true}},country:{select:{code:true,name:true}},originalLanguage:{select:{code:true,name:true}},genres:{select:{genre:{select:{slug:true,name:true}}}}});
const seriesSelect=Prisma.validator<Prisma.SeriesSelect>()({id:true,slug:true,title:true,shortSynopsis:true,releaseYear:true,maturityRating:true,maturityLevel:true,status:true,posterAsset:{select:{publicUrl:true}},backdropAsset:{select:{publicUrl:true}},genres:{select:{genre:{select:{slug:true,name:true}}}}});

function published(){return {status:ContentStatus.PUBLISHED,deletedAt:null,publishedAt:{lte:new Date()}} as const}

export async function listMovies(input:CatalogQuery):Promise<CursorPage<Prisma.MovieGetPayload<{select:typeof movieSelect}>>>{
  const where:Prisma.MovieWhereInput={...published(),...(input.genre?{genres:{some:{genre:{slug:input.genre}}}}:{}),...(input.country?{country:{code:input.country}}:{}),...(input.language?{originalLanguage:{code:input.language}}:{}),...(input.year?{releaseYear:input.year}:{})};
  const rows=await db.movie.findMany({where,select:movieSelect,take:input.limit+1,...(input.cursor?{cursor:{id:input.cursor},skip:1}:{}),orderBy:[{publishedAt:"desc"},{id:"desc"}]});
  const hasMore=rows.length>input.limit;const items=hasMore?rows.slice(0,input.limit):rows;
  return {items,nextCursor:hasMore?items.at(-1)?.id??null:null};
}

export async function getMovie(slug:string){const movie=await db.movie.findFirst({where:{slug,...published()},select:{...movieSelect,synopsis:true,releaseDate:true,videoAsset:{select:{id:true,status:true}},credits:{orderBy:{billingOrder:"asc"},select:{role:true,characterName:true,person:{select:{name:true,slug:true}}}},rights:{select:{accessModel:true,availableFrom:true,availableUntil:true,subscriptionTiers:true,territories:{select:{allowed:true,country:{select:{code:true,name:true}}}}}}}});if(!movie)throw Errors.content();return movie}

export async function listSeries(input:CatalogQuery):Promise<CursorPage<Prisma.SeriesGetPayload<{select:typeof seriesSelect}>>>{const where:Prisma.SeriesWhereInput={...published(),...(input.genre?{genres:{some:{genre:{slug:input.genre}}}}:{}),...(input.year?{releaseYear:input.year}:{})};const rows=await db.series.findMany({where,select:seriesSelect,take:input.limit+1,...(input.cursor?{cursor:{id:input.cursor},skip:1}:{}),orderBy:[{publishedAt:"desc"},{id:"desc"}]});const hasMore=rows.length>input.limit;const items=hasMore?rows.slice(0,input.limit):rows;return {items,nextCursor:hasMore?items.at(-1)?.id??null:null}}

export async function getSeries(slug:string){const series=await db.series.findFirst({where:{slug,...published()},select:{...seriesSelect,synopsis:true,seasons:{orderBy:{seasonNumber:"asc"},select:{id:true,seasonNumber:true,title:true,episodes:{where:{...published()},orderBy:{episodeNumber:"asc"},select:{id:true,episodeNumber:true,title:true,synopsis:true,runtimeSeconds:true,releaseDate:true,thumbnailAsset:{select:{publicUrl:true}}}}}},credits:{orderBy:{billingOrder:"asc"},select:{role:true,characterName:true,person:{select:{name:true,slug:true}}}}}});if(!series)throw Errors.content();return series}

export async function ensurePublishedContent(contentType:"MOVIE"|"SERIES"|"EPISODE",contentId:string){if(contentType==="MOVIE")return Boolean(await db.movie.findFirst({where:{id:contentId,...published()},select:{id:true}}));if(contentType==="SERIES")return Boolean(await db.series.findFirst({where:{id:contentId,...published()},select:{id:true}}));return Boolean(await db.episode.findFirst({where:{id:contentId,...published()},select:{id:true}}))}
