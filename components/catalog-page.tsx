import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { CatalogExplorer } from "@/components/catalog-explorer";
import type { MediaTitle } from "@/types/media";

export function CatalogPage({ title, description, items }: { title: string; description: string; items: MediaTitle[] }) {
  return <main><Header /><section className="page-mast"><small>EXPLORE SKYBOX</small><h1>{title}</h1><p>{description}</p></section><CatalogExplorer items={items}/><Footer /></main>;
}
