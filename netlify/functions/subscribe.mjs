import { getStore } from "@netlify/blobs";

export default async (request) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const subscription = await request.json();
    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return Response.json({ error: "Invalid subscription" }, { status: 400 });
    }
    const store = getStore("glam-push-subscriptions");
    const subscriptions = (await store.get("subscriptions", { type: "json" })) || [];
    const next = [...subscriptions.filter((item) => item.endpoint !== subscription.endpoint), subscription];
    await store.setJSON("subscriptions", next);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Push subscription failed", error);
    return Response.json({ error: "Could not enable reminders" }, { status: 500 });
  }
};
