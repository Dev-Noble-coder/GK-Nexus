import {
  BackpackIcon,
  DropIcon,
  HeadphonesIcon,
  type Icon,
  SneakerIcon,
  SunglassesIcon,
  TShirtIcon,
  WatchIcon,
} from "@phosphor-icons/react";
import { photo } from "@/mocks/seed";
import type { Category, ProductTag } from "../api/schemas";

export const categories: Record<Category, { label: string; blurb: string; icon: Icon; image: string }> = {
  audio: {
    label: "Audio",
    blurb: "Headphones & speakers",
    icon: HeadphonesIcon,
    image: photo("1505740420928-5e560c06d30e", 700),
  },
  wearables: {
    label: "Wearables",
    blurb: "Watches & smart tech",
    icon: WatchIcon,
    image: photo("1523275335684-37898b6baf30", 700),
  },
  footwear: {
    label: "Footwear",
    blurb: "Runners to loafers",
    icon: SneakerIcon,
    image: photo("1542291026-7eec264c27ff", 700),
  },
  apparel: {
    label: "Apparel",
    blurb: "Everyday essentials",
    icon: TShirtIcon,
    image: photo("1556821840-3a63f95609a7", 700),
  },
  bags: {
    label: "Bags",
    blurb: "Carry it all",
    icon: BackpackIcon,
    image: photo("1553062407-98eeb64c6a62", 700),
  },
  beauty: {
    label: "Beauty",
    blurb: "Scent & self-care",
    icon: DropIcon,
    image: photo("1541643600914-78b084683601", 700),
  },
  lifestyle: {
    label: "Lifestyle",
    blurb: "Things that spark joy",
    icon: SunglassesIcon,
    image: photo("1572635196237-14b3f281503f", 700),
  },
};

export const tagMeta: Record<ProductTag, { label: string; tone: "lime" | "ink" | "error" | "violet" }> = {
  new: { label: "New", tone: "lime" },
  bestseller: { label: "Bestseller", tone: "ink" },
  sale: { label: "Sale", tone: "error" },
  limited: { label: "Limited", tone: "violet" },
};

export function discountPercent(price: number, compareAt: number | null) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round((1 - price / compareAt) * 100);
}
