import { CatalogPage } from "@/components/catalog-page";
import { titles } from "@/lib/catalog";
export default function MoviesPage(){return <CatalogPage title="Movies" description="Unforgettable stories, from homegrown originals to world cinema." items={titles.filter((item)=>item.kind === "movie")} />}
