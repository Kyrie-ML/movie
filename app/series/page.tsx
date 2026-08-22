import { CatalogPage } from "@/components/catalog-page";
import { titles } from "@/lib/catalog";
export default function SeriesPage(){return <CatalogPage title="Series" description="Stories with room to breathe. Start a new obsession." items={titles.filter((item)=>item.kind === "series")} />}
