import type { MediaTitle } from "@/types/media";

export const titles: MediaTitle[] = [
  { id: "horizon", slug: "the-last-horizon", title: "The Last Horizon", eyebrow: "A SKYBOX ORIGINAL", kind: "movie", year: 2026, maturity: "16+", duration: "2h 18m", genres: ["Sci-Fi", "Drama", "Adventure"], synopsis: "When the sky begins to fracture, a climate physicist returns home to Mombasa and discovers that the future of Earth is hidden inside an impossible signal.", accent: "#a7c6d9", accentSoft: "#1c3548", visual: "horizon", rank: 1, match: 98, quality: "4K" },
  { id: "dust", slug: "red-dust", title: "Red Dust", kind: "movie", year: 2025, maturity: "16+", duration: "1h 52m", genres: ["Action", "Thriller", "Drama"], synopsis: "A relentless detective follows a vanished convoy into the red wilderness.", accent: "#e55d3f", accentSoft: "#542015", visual: "desert", rank: 2, match: 96, quality: "4K" },
  { id: "monsoon", slug: "monsoon-city", title: "Monsoon City", kind: "series", year: 2026, maturity: "13+", duration: "8 episodes", genres: ["Crime", "Mystery"], synopsis: "One storm. Six strangers. A city full of secrets.", accent: "#d7b98a", accentSoft: "#2c3541", visual: "rain", rank: 3, match: 95, quality: "4K" },
  { id: "sauti", slug: "sauti", title: "Sauti", kind: "movie", year: 2025, maturity: "PG", duration: "1h 24m", genres: ["Comedy", "Music", "Family", "Drama"], synopsis: "A young singer rediscovers her voice on the coast of Zanzibar.", accent: "#efb95f", accentSoft: "#51331e", visual: "sauti", rank: 4, match: 94, quality: "HD" },
  { id: "wild", slug: "the-wild-within", title: "The Wild Within", kind: "series", year: 2026, maturity: "13+", duration: "6 episodes", genres: ["Nature", "Documentary"], synopsis: "The intimate lives of Africa's most elusive animals.", accent: "#9ab26b", accentSoft: "#243622", visual: "wild", rank: 5, match: 93, quality: "4K" },
  { id: "vault", slug: "vault-17", title: "Vault 17", kind: "movie", year: 2024, maturity: "18+", duration: "2h 01m", genres: ["Action", "Thriller"], synopsis: "The perfect heist was only the beginning.", accent: "#d5b48b", accentSoft: "#3e3029", visual: "vault", rank: 6, match: 91, quality: "4K" },
  { id: "echoes", slug: "echoes-of-lamu", title: "Echoes of Lamu", kind: "movie", year: 2026, maturity: "PG", duration: "1h 39m", genres: ["Romance", "Drama"], synopsis: "Two old friends meet again where the ocean remembers everything.", accent: "#6eb7c7", accentSoft: "#173b46", visual: "coast", rank: 7, match: 90, quality: "HD" },
  { id: "night", slug: "nairobi-after-dark", title: "Nairobi After Dark", kind: "series", year: 2025, maturity: "18+", duration: "10 episodes", genres: ["Crime", "Drama"], synopsis: "Every light in the city casts a shadow.", accent: "#c85746", accentSoft: "#381825", visual: "night", rank: 8, match: 89, quality: "4K" },
  { id: "kingdom", slug: "kingdom-of-stone", title: "Kingdom of Stone", kind: "movie", year: 2024, maturity: "13+", duration: "2h 08m", genres: ["Epic", "History"], synopsis: "An ancient kingdom fights to write its own ending.", accent: "#d4a34f", accentSoft: "#43311a", visual: "stone", rank: 9, match: 88, quality: "4K" },
  { id: "signal", slug: "signal-zero", title: "Signal Zero", kind: "series", year: 2026, maturity: "16+", duration: "8 episodes", genres: ["Sci-Fi", "Mystery"], synopsis: "At midnight, every radio on Earth receives the same message.", accent: "#b49bdb", accentSoft: "#2f2443", visual: "signal", rank: 10, match: 87, quality: "4K" },
  { id: "ember", slug: "ember-lines", title: "Ember Lines", kind: "movie", year: 2025, maturity: "16+", duration: "1h 48m", genres: ["Drama", "Mystery"], synopsis: "A family secret rises from the ashes.", accent: "#f08058", accentSoft: "#4a241e", visual: "ember", progress: 68, match: 92, quality: "HD" },
  { id: "north", slug: "north-of-silence", title: "North of Silence", kind: "series", year: 2025, maturity: "13+", duration: "S1:E4", genres: ["Mystery", "Drama"], synopsis: "In the coldest place on Earth, silence can be deadly.", accent: "#b8d8de", accentSoft: "#243a42", visual: "ice", progress: 42, match: 90, quality: "4K" }
];

const metadata: Record<string, Pick<MediaTitle, "country" | "language" | "runtimeMinutes" | "rating" | "cast" | "director">> = {
  horizon: { country: "Kenya", language: "Kiswahili", runtimeMinutes: 138, rating: 8.7, cast: ["Amara Njeri", "David Ouma"], director: "Wanjiku Kamau" },
  dust: { country: "South Africa", language: "English", runtimeMinutes: 112, rating: 7.8, cast: ["Thabo Maseko", "Lerato Dube"], director: "Naledi Khoza" },
  monsoon: { country: "India", language: "Hindi", runtimeMinutes: 48, rating: 8.3, cast: ["Anika Rao", "Dev Malik"], director: "Mira Kapoor" },
  sauti: { country: "Tanzania", language: "Kiswahili", runtimeMinutes: 84, rating: 8.1, cast: ["Asha Mwinyi", "Juma Said"], director: "Neema Salim" },
  wild: { country: "Kenya", language: "English", runtimeMinutes: 52, rating: 9.0, cast: ["Nia Kendi"], director: "Peter Mwangi" },
  vault: { country: "UK", language: "English", runtimeMinutes: 121, rating: 7.6, cast: ["Elias Reed", "Maya Cole"], director: "Noah Grant" },
  echoes: { country: "Kenya", language: "Kiswahili", runtimeMinutes: 99, rating: 8.4, cast: ["Leila Hassan", "Omar Ali"], director: "Salma Noor" },
  night: { country: "Kenya", language: "English", runtimeMinutes: 47, rating: 8.5, cast: ["Amara Njeri", "Brian Otieno"], director: "Kamau Kariuki" },
  kingdom: { country: "Ghana", language: "English", runtimeMinutes: 128, rating: 7.9, cast: ["Kofi Mensah", "Ama Boateng"], director: "Kwame Asante" },
  signal: { country: "Nigeria", language: "English", runtimeMinutes: 51, rating: 8.2, cast: ["Adaeze Okafor", "Tunde Bello"], director: "Ifeanyi Eze" },
  ember: { country: "Uganda", language: "English", runtimeMinutes: 108, rating: 7.7, cast: ["Amina Naki", "Joel Kato"], director: "Sarah Nabirye" },
  north: { country: "South Africa", language: "English", runtimeMinutes: 54, rating: 8.0, cast: ["Lerato Dube", "Johan Visser"], director: "Naledi Khoza" },
};

for (const title of titles) Object.assign(title, metadata[title.id]);

export const featured = titles[0];
export const continueWatching = titles.filter((title) => title.progress);
export const topTen = titles.filter((title) => title.rank);
export function getTitle(slug: string) { return titles.find((title) => title.slug === slug); }
