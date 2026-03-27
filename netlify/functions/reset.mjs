import { getStore } from "@netlify/blobs";

const DEFAULT_STATE = (date) => ({
  trayDate: date || new Date().toISOString().split("T")[0],
  counts: { Chetan: 0, Avinash: 0, Kalpesh: 0, Gaurav: 0 },
  createdAt: new Date().toISOString(),
});

export default async (req, context) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { secret, trayDate } = body;
  const expectedSecret = process.env.RESET_SECRET;

  if (!expectedSecret) {
    return Response.json({ error: "Server misconfigured: RESET_SECRET not set" }, { status: 500 });
  }

  if (!secret || secret !== expectedSecret) {
    return Response.json({ error: "Invalid secret" }, { status: 403 });
  }

  try {
    const store = getStore({ name: "egg-tracker", consistency: "strong" });

    // Load current state and archive to history
    const raw = await store.get("state");
    if (raw) {
      const oldState = JSON.parse(raw);
      const histRaw = await store.get("history");
      const history = histRaw ? JSON.parse(histRaw) : [];

      history.unshift({
        ...oldState,
        resetAt: new Date().toISOString(),
      });

      // Keep last 50 entries
      await store.set("history", JSON.stringify(history.slice(0, 50)));
    }

    // Set new fresh state
    const newState = DEFAULT_STATE(trayDate);
    await store.set("state", JSON.stringify(newState));

    return Response.json(newState);
  } catch (err) {
    console.error("reset error:", err);
    return Response.json({ error: "Storage error" }, { status: 500 });
  }
};

export const config = { path: "/api/reset" };
