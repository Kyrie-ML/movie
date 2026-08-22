import {
  AdminRoleCode,
  CollectionType,
  ContentStatus,
  HomepageModuleType,
  PermissionCode,
  PrismaClient,
} from "@prisma/client";

const db = new PrismaClient();

const genres = [
  "Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary",
  "Drama", "Family", "Fantasy", "History", "Horror", "Music", "Mystery",
  "Romance", "Science Fiction", "Thriller", "War", "Western",
];

const countries = [
  ["KE", "Kenya"], ["NG", "Nigeria"], ["ZA", "South Africa"],
  ["GH", "Ghana"], ["TZ", "Tanzania"], ["UG", "Uganda"],
  ["US", "United States"], ["GB", "United Kingdom"], ["IN", "India"],
  ["KR", "South Korea"],
] as const;

const languages = [
  ["en", "English"], ["sw", "Kiswahili"], ["fr", "French"],
  ["ar", "Arabic"], ["hi", "Hindi"], ["ko", "Korean"], ["mas", "Maa"],
] as const;

const plans = [
  { code: "FREE", name: "Free", priceMinor: 0, maxQuality: "720p", maxDevices: 1, maxConcurrentStreams: 1, maximumProfiles: 1, adsEnabled: true },
  { code: "MOBILE", name: "Mobile", priceMinor: 49900, maxQuality: "480p", maxDevices: 2, maxConcurrentStreams: 1, maximumProfiles: 2, adsEnabled: false },
  { code: "STANDARD", name: "Standard", priceMinor: 99900, maxQuality: "1080p", maxDevices: 5, maxConcurrentStreams: 2, maximumProfiles: 4, adsEnabled: false },
  { code: "PREMIUM", name: "Premium", priceMinor: 149900, maxQuality: "2160p", maxDevices: 10, maxConcurrentStreams: 4, maximumProfiles: 6, adsEnabled: false, downloadsEnabled: true },
] as const;

const rolePermissions: Record<AdminRoleCode, PermissionCode[]> = {
  SUPER_ADMIN: Object.values(PermissionCode),
  CONTENT_MANAGER: [PermissionCode.CONTENT_READ, PermissionCode.CONTENT_CREATE, PermissionCode.CONTENT_UPDATE, PermissionCode.CONTENT_PUBLISH, PermissionCode.CONTENT_ARCHIVE],
  EDITOR: [PermissionCode.CONTENT_READ, PermissionCode.CONTENT_CREATE, PermissionCode.CONTENT_UPDATE],
  RIGHTS_MANAGER: [PermissionCode.CONTENT_READ, PermissionCode.RIGHTS_READ, PermissionCode.RIGHTS_UPDATE],
  LIVE_OPERATOR: [PermissionCode.CONTENT_READ, PermissionCode.LIVE_READ, PermissionCode.LIVE_MANAGE],
  FINANCE: [PermissionCode.BILLING_READ, PermissionCode.BILLING_MANAGE, PermissionCode.ANALYTICS_READ],
  SUPPORT: [PermissionCode.USERS_READ, PermissionCode.USERS_SUPPORT, PermissionCode.BILLING_READ],
  ANALYST: [PermissionCode.CONTENT_READ, PermissionCode.LIVE_READ, PermissionCode.ANALYTICS_READ],
};

async function seedReferenceData() {
  for (const name of genres) {
    const slug = name.toLowerCase().replaceAll(" ", "-");
    await db.genre.upsert({ where: { slug }, update: { name }, create: { name, slug } });
  }
  for (const [code, name] of countries) {
    await db.country.upsert({ where: { code }, update: { name }, create: { code, name } });
  }
  for (const [code, name] of languages) {
    await db.language.upsert({ where: { code }, update: { name }, create: { code, name } });
  }
  for (const plan of plans) {
    await db.plan.upsert({
      where: { code: plan.code },
      update: { ...plan, currency: "KES" },
      create: { ...plan, currency: "KES" },
    });
  }
}

async function seedAccessControl() {
  for (const code of Object.values(PermissionCode)) {
    await db.permission.upsert({
      where: { code },
      update: {},
      create: { code, description: code.toLowerCase().replaceAll("_", " ") },
    });
  }
  for (const code of Object.values(AdminRoleCode)) {
    const role = await db.adminRole.upsert({
      where: { code },
      update: {},
      create: { code, name: code.toLowerCase().split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ") },
    });
    const permissions = await db.permission.findMany({ where: { code: { in: rolePermissions[code] } } });
    await db.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
      skipDuplicates: true,
    });
  }
}

async function seedDemoProgramming() {
  const kenya = await db.country.findUniqueOrThrow({ where: { code: "KE" } });
  const english = await db.language.findUniqueOrThrow({ where: { code: "en" } });
  const drama = await db.genre.findUniqueOrThrow({ where: { slug: "drama" } });

  const movie = await db.movie.upsert({
    where: { slug: "demo-nairobi-after-rain" },
    update: {},
    create: {
      title: "[DEMO] Nairobi After Rain",
      slug: "demo-nairobi-after-rain",
      shortSynopsis: "Development-only placeholder metadata.",
      synopsis: "A clearly labeled development record. No video or distribution rights are attached.",
      releaseYear: 2026,
      runtimeSeconds: 5400,
      maturityRating: "PG",
      maturityLevel: 12,
      status: ContentStatus.DRAFT,
      countryId: kenya.id,
      originalLanguageId: english.id,
      genres: { create: { genreId: drama.id } },
    },
  });

  const series = await db.series.upsert({
    where: { slug: "demo-stories-of-the-rift" },
    update: {},
    create: {
      title: "[DEMO] Stories of the Rift",
      slug: "demo-stories-of-the-rift",
      shortSynopsis: "Development-only placeholder metadata.",
      synopsis: "A clearly labeled development record. No video or distribution rights are attached.",
      releaseYear: 2026,
      maturityRating: "PG",
      maturityLevel: 12,
      status: ContentStatus.DRAFT,
      genres: { create: { genreId: drama.id } },
      seasons: {
        create: {
          seasonNumber: 1,
          title: "Demo Season",
          episodes: {
            create: {
              episodeNumber: 1,
              title: "[DEMO] First Light",
              synopsis: "Metadata-only development episode with no playable asset.",
              runtimeSeconds: 2700,
              status: ContentStatus.DRAFT,
            },
          },
        },
      },
    },
  });

  const collection = await db.collection.upsert({
    where: { slug: "demo-editors-picks" },
    update: {},
    create: {
      name: "[DEMO] Editor's Picks",
      slug: "demo-editors-picks",
      description: "Development-only programming collection.",
      type: CollectionType.MANUAL,
    },
  });
  await db.collectionItem.createMany({
    data: [
      { collectionId: collection.id, contentType: "MOVIE", contentId: movie.id, position: 0 },
      { collectionId: collection.id, contentType: "SERIES", contentId: series.id, position: 1 },
    ],
    skipDuplicates: true,
  });
  await db.homepageModule.upsert({
    where: { id: "demo-home-collection" },
    update: { collectionId: collection.id },
    create: {
      id: "demo-home-collection",
      title: "[DEMO] Editor's Picks",
      type: HomepageModuleType.COLLECTION,
      position: 100,
      enabled: false,
      collectionId: collection.id,
    },
  });
  await db.liveChannel.upsert({
    where: { slug: "demo-skybox-live" },
    update: {},
    create: {
      name: "[DEMO] SkyBox Live",
      slug: "demo-skybox-live",
      description: "Disabled development channel; no ingest or playback asset is attached.",
      enabled: false,
    },
  });
}

async function seedFlags() {
  for (const [key, enabled] of Object.entries({
    liveTv: true,
    watchParty: false,
    semanticSearch: false,
    downloads: false,
    ads: false,
    rentals: false,
    purchases: false,
  })) {
    await db.featureFlag.upsert({ where: { key }, update: {}, create: { key, enabled } });
  }
}

async function main() {
  await seedReferenceData();
  await seedAccessControl();
  await seedDemoProgramming();
  await seedFlags();
}

main()
  .then(() => console.info("SkyBox development data seeded."))
  .catch((error: unknown) => {
    console.error("SkyBox seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => db.$disconnect());
