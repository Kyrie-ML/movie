import { CatalogPage } from "@/components/catalog-page";
import { titles } from "@/lib/catalog";

export default function NewAndPopularPage() {
  return <CatalogPage title="New & Popular" description="Fresh premieres, returning favourites, and the stories everyone is talking about." items={[...titles].sort((a, b) => b.year - a.year || (a.rank ?? 99) - (b.rank ?? 99))} />;
}
