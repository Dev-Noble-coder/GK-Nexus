import { createCn } from "cn/config";

/** The type roles, defined as `type-*` utilities in src/index.css. */
const typeRoles = [
  "display",
  "h1",
  "h2",
  "h3",
  "h4",
  "stat",
  "price",
  "body-lg",
  "body",
  "body-sm",
  "body-sm-medium",
  "caption",
  "label",
];

/**
 * clsx + tailwind-merge, taught that a `type-*` role sets font, size, weight, line height,
 * tracking and case together — so `cn("text-sm font-medium", "type-h2")` keeps only `type-h2`.
 */
export const cn = createCn({
  extend: {
    classGroups: { "type-role": [{ type: typeRoles }] },
    conflictingClassGroups: {
      "type-role": ["font-family", "font-size", "font-weight", "leading", "tracking", "text-transform"],
    },
  },
});
