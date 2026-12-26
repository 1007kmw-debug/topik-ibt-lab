export async function post<T>(url: string, body: FormData | object): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    ...(body instanceof FormData
      ? { body }
      : { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "Request failed. Please try again.");
  }
  return data;
}
