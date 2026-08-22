import { notFound } from "next/navigation";
import { DetailPage } from "@/components/detail-page";
import { getTitle } from "@/lib/catalog";
export default async function SeriesPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const media=getTitle(slug);if(!media)notFound();return <DetailPage media={media}/>}
