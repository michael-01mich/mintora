const getStringProperty = (value: unknown, key: string): string | undefined => {
  if (!value || typeof value !== "object" || !(key in value)) return undefined;

  const property = (value as Record<string, unknown>)[key];
  return typeof property === "string" && property.trim() ? property : undefined;
};

export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof Error && error.message) return error.message;

  const directMessage = getStringProperty(error, "message");
  if (directMessage) return directMessage;

  if (error && typeof error === "object" && "error" in error) {
    const nestedError = (error as { error?: unknown }).error;
    const nestedMessage = getStringProperty(nestedError, "message") || getStringProperty(nestedError, "reason");
    if (nestedMessage) return nestedMessage;
  }

  if (typeof error === "string" && error.trim()) return error;

  return fallback;
};
