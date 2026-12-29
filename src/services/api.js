export async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Some responses may have no body, so don't crash on empty JSON
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.message || data.error || `Request failed (${res.status})`);
    error.status = res.status;                 // 401, 404, 409 ...
    error.fieldErrors = Object.fromEntries(    // { email: "...", password: "..." }
      (data.errors ?? []).map((e) => [e.field, e.message])
    );
    throw error;
  }
  return data;
}