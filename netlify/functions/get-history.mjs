import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  try {
    const store = getStore({ name: "egg-tracker", consistency: "strong" });
    const raw = await store.get("history");
    const history = raw ? JSON.parse(raw) : [];
    return Response.json(history);
  } catch (err) {
    console.error("get-history error:", err);
    return Response.json([]);
  }
};

export const config = { path: "/api/get-history" };
