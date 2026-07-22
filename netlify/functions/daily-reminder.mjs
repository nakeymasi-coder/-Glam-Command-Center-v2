import { getStore } from "@netlify/blobs";
import webpush from "web-push";

const PUBLIC_KEY = "BJepzFEtDjOVeAASf4hxJzqZBfV-lyTknvj7L7SWYXRbieAzY2gOVMpAMzOBtVSWA14TWd3Dj96wtdGJ-dW8BhU";

export default async () => {
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!privateKey) return new Response("VAPID key missing", { status: 503 });

  const now = new Date();
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "America/Indiana/Indianapolis" }).format(now));
  const date = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "America/Indiana/Indianapolis" }).format(now);
  if (hour !== 8) return new Response("Not reminder hour");

  const store = getStore("glam-push-subscriptions");
  if (await store.get("last-sent-date") === date) return new Response("Already sent today");

  const subscriptions = (await store.get("subscriptions", { type: "json" })) || [];
  webpush.setVapidDetails("mailto:hello@glamhustlehub.com", PUBLIC_KEY, privateKey);
  const payload = JSON.stringify({
    title: "Good morning, Glam ✨",
    body: "Your Morning Glow and today's focused plan are ready.",
    url: "/#morning"
  });

  const active = [];
  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification(subscription, payload);
      active.push(subscription);
    } catch (error) {
      if (error?.statusCode !== 404 && error?.statusCode !== 410) {
        console.error("Push send failed", error);
        active.push(subscription);
      }
    }
  }
  await store.setJSON("subscriptions", active);
  await store.set("last-sent-date", date);
  return new Response(`Sent ${active.length} reminders`);
};

export const config = { schedule: "0 * * * *" };
