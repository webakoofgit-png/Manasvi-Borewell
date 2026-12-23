import business from "./business.json" with { type: "json" };
export function settings(env) {
  const number = (key) => {
    const value = (env[key] || "").trim();
    if (value && !/^[1-9]\d{7,14}$/.test(value))
      throw Error(key + " must contain 8–15 international digits");
    return value;
  };
  const site = (env.VITE_SITE_URL || "").replace(/\/$/, "");
  if (site && (!site.startsWith("https://") || new URL(site).origin !== site))
    throw Error("Use a public HTTPS origin for VITE_SITE_URL");
  for (const url of [business.mapsUrl, business.profileUrl])
    if (url && new URL(url).protocol !== "https:")
      throw Error("Business links must use HTTPS");
  return {
    phone: number("VITE_PHONE") || business.phone,
    recipient: number("VITE_WHATSAPP") || business.phone,
    site,
    storage: env.VITE_STATIC_ONLY !== "true",
  };
}
export const { phone, recipient, site, storage } = settings({
  ...import.meta.env,
  VITE_SITE_URL: import.meta.env?.VITE_SITE_URL,
});
export function track(event, kind) {
  window.dataLayer ??= [];
  window.dataLayer.push({ event, kind });
}
