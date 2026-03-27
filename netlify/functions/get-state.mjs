import { getStore } from "@netlify/blobs";

const DEFAULT_STATE = {
  trayDate: new Date().toISOString().split("T")[0],
  counts: { Chetan: 0, Avinash: 0, Kalpesh: 0, Gaurav: 0 },
  createdAt: new Date().toISOString(),
};

export default async (req, context) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  try {
    const store = getStore({ name: "egg-tracker", consistency: "strong" });
    const raw = await store.get("state");
    const state = raw ? JSON.parse(raw) : DEFAULT_STATE;
    return Response.json(state);
  } catch (err) {
    console.error("get-state error:", err);
    return Response.json(DEFAULT_STATE);
  }
};

export const config = { path: "/api/get-state" };
