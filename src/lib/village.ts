import type {
  VillageFarmerGroup,
  VillageMapPoint,
  VillagePotential,
  VillageProfile,
  VillageSection,
  VillageSource,
  VillageStatistic,
} from "@prisma/client";

import type {
  VillageFarmerGroupFormValues,
  VillageMapPointFormValues,
  VillagePotentialFormValues,
  VillageProfileFormValues,
  VillageSectionFormValues,
  VillageSourceFormValues,
  VillageStatisticFormValues,
} from "@/lib/validations/village";

function numberToInput(value: number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

export function toVillageProfileFormValues(
  profile: VillageProfile,
): VillageProfileFormValues {
  return {
    name: profile.name,
    tagline: profile.tagline ?? "",
    summary: profile.summary,
    history: profile.history ?? "",
    vision: profile.vision ?? "",
    mission: profile.mission,
    address: profile.address ?? "",
    phone: profile.phone ?? "",
    email: profile.email ?? "",
    instagramUrl: profile.instagramUrl ?? "",
    facebookUrl: profile.facebookUrl ?? "",
    youtubeUrl: profile.youtubeUrl ?? "",
    areaHectare: numberToInput(profile.areaHectare),
    population: numberToInput(profile.population),
    households: numberToInput(profile.households),
    hamlets: profile.hamlets,
    rwCount: numberToInput(profile.rwCount),
    rtCount: numberToInput(profile.rtCount),
    boundaryNorth: profile.boundaryNorth ?? "",
    boundaryEast: profile.boundaryEast ?? "",
    boundarySouth: profile.boundarySouth ?? "",
    boundaryWest: profile.boundaryWest ?? "",
    latitude: numberToInput(profile.latitude),
    longitude: numberToInput(profile.longitude),
    defaultZoom: String(profile.defaultZoom),
    coverUrl: profile.coverUrl ?? "",
    coverCloudinaryId: profile.coverCloudinaryId ?? "",
    sourceNotes: profile.sourceNotes ?? "",
  };
}

export function toVillageSectionFormValues(
  section: VillageSection,
): VillageSectionFormValues {
  return {
    title: section.title,
    content: section.content,
    order: String(section.order),
    published: section.published,
  };
}

export function toVillageStatisticFormValues(
  statistic: VillageStatistic,
): VillageStatisticFormValues {
  return {
    label: statistic.label,
    value: statistic.value,
    unit: statistic.unit ?? "",
    category: statistic.category,
    order: String(statistic.order),
    published: statistic.published,
  };
}

export function toVillagePotentialFormValues(
  potential: VillagePotential,
): VillagePotentialFormValues {
  return {
    title: potential.title,
    category: potential.category,
    description: potential.description,
    commodities: potential.commodities,
    landAreaHectare: numberToInput(potential.landAreaHectare),
    farmerCount: numberToInput(potential.farmerCount),
    annualProduction: numberToInput(potential.annualProduction),
    productionUnit: potential.productionUnit ?? "",
    imageUrl: potential.imageUrl ?? "",
    imageCloudinaryId: potential.imageCloudinaryId ?? "",
    order: String(potential.order),
    published: potential.published,
  };
}

export function toVillageFarmerGroupFormValues(
  group: VillageFarmerGroup,
): VillageFarmerGroupFormValues {
  return {
    name: group.name,
    leader: group.leader ?? "",
    memberCount: numberToInput(group.memberCount),
    commodities: group.commodities,
    landAreaHectare: numberToInput(group.landAreaHectare),
    address: group.address ?? "",
    phone: group.phone ?? "",
    latitude: numberToInput(group.latitude),
    longitude: numberToInput(group.longitude),
    imageUrl: group.imageUrl ?? "",
    imageCloudinaryId: group.imageCloudinaryId ?? "",
    order: String(group.order),
    published: group.published,
  };
}

export function toVillageMapPointFormValues(
  point: VillageMapPoint,
): VillageMapPointFormValues {
  return {
    name: point.name,
    category: point.category,
    description: point.description ?? "",
    address: point.address ?? "",
    latitude: String(point.latitude),
    longitude: String(point.longitude),
    imageUrl: point.imageUrl ?? "",
    imageCloudinaryId: point.imageCloudinaryId ?? "",
    order: String(point.order),
    published: point.published,
  };
}

export function toVillageSourceFormValues(
  source: VillageSource,
): VillageSourceFormValues {
  return {
    title: source.title,
    url: source.url,
    publishedAt: source.publishedAt ?? "",
    order: String(source.order),
    published: source.published,
  };
}
