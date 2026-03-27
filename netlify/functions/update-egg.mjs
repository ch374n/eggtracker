import { getStore } from "@netlify/blobs";

const PEOPLE = ["Chetan", "Avinash", "Kalpesh", "Gaurav"];

const DEFAULT_STATE = {
  trayDate: new Date().toISOString().split("T")[0],
  counts: { Chetan: 0, Avinash: 0, Kalpesh: 0, Gaurav: 0 },
  createdAt: new Date().toISOString(),
};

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

  const { person, delta = 1 } = body;

  if (!PEOPLE.includes(person)) {
    return Response.json({ error: "Invalid person" }, { status: 400 });
  }

  if (![-1, 1].includes(delta)) {
    return Response.json({ error: "Invalid delta" }, { status: 400 });
  }

  try {
    const store = getStore({ name: "egg-tracker", consistency: "strong" });
    const raw = await store.get("state");
    const state = raw ? JSON.parse(raw) : { ...DEFAULT_STATE };

    const newCount = (state.counts[person] || 0) + delta;
    state.counts[person] = Math.max(0, newCount);

    await store.set("state", JSON.stringify(state));
    return Response.json(state);
  } catch (err) {
    console.error("update-egg error:", err);
    return Response.json({ error: "Storage error" }, { status: 500 });
  }
};

export const config = { path: "/api/update-egg" };
