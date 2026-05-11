export const builderCode = "bc_qiiu6o50" as const;

const builderMagic = "80218021802180218021802180218021";

export const getBuilderCodeDataSuffix = (): `0x${string}` => {
  const bytes = new TextEncoder().encode(builderCode);
  const hex = Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  const lengthHex = bytes.length.toString(16).padStart(2, "0");

  return `0x${hex}${lengthHex}00${builderMagic}` as `0x${string}`;
};

export const builderCodeDataSuffix = getBuilderCodeDataSuffix();

export const hasBuilderCodeSuffix = (data?: `0x${string}` | string | null): boolean => {
  return Boolean(data?.toLowerCase().endsWith(builderCodeDataSuffix.slice(2).toLowerCase()));
};

export const ensureBuilderCodeSuffix = (data?: `0x${string}` | string | null): `0x${string}` => {
  const normalized = typeof data === "string" && data.startsWith("0x") ? data : "0x";
  if (hasBuilderCodeSuffix(normalized)) return normalized as `0x${string}`;

  return `${normalized}${builderCodeDataSuffix.slice(2)}` as `0x${string}`;
};
