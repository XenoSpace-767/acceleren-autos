export async function submitForm<T extends Record<string, unknown>>(values: T) {
  const response = await fetch("/api/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
  const result: { ok?: boolean; reference?: string; error?: string } = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    throw new Error(result.error ?? "We couldn't send your request. Please try again.");
  }
  return result;
}
