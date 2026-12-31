async function request(path, options) {
  let response;
  try {
    response = await fetch(path, options);
  } catch {
    throw new Error("We could not reach the server. Please try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    throw new Error(data?.error ?? "The server is not available right now.");
  }
  return data;
}

export const fetchWishes = () => request("/api/wishes");

export const sendRsvp = (rsvp) =>
  request("/api/rsvps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(rsvp),
  });
