import { createContext, useContext, useEffect, useState } from "react";
export const enabled =
  import.meta.env.VITE_STATIC_ONLY !== "true" &&
  (!import.meta.env.DEV || import.meta.env.DEV_ADMIN_AVAILABLE);
export const url = (path) => "/uploads/" + path;
export const video = (path) => /\.(mp4|webm)$/i.test(path);
export function projectPhoto(media, s) {
  const photo = media("project-" + s.service).find((x) => !video(x.path));
  return photo ? url(photo.path) : "/assets/" + s.photo;
}
const Media = createContext([]);
export function MediaProvider({ children }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    async function refresh() {
      try {
        const r = await fetch("/api/media", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (r.ok) {
          const items = await r.json();
          if (Array.isArray(items)) setItems(items);
        }
      } catch {
        /* Keep the original site available if storage is offline. */
      }
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return <Media.Provider value={items}>{children}</Media.Provider>;
}
export function useMedia() {
  const items = useContext(Media);
  return (slot) => items.filter((x) => x.slot === slot);
}
export function Photos({ items, title }) {
  return (
    <div className="site-photos">
      {items.map(({ path }, i) =>
        video(path) ? (
          <video
            key={path}
            controls
            playsInline
            preload="none"
            aria-label={title + " video " + (i + 1)}
            src={url(path)}
          />
        ) : (
          <a key={path} href={url(path)} target="_blank" rel="noreferrer">
            <img
              loading="lazy"
              src={url(path)}
              alt={title + " photo " + (i + 1)}
            />
          </a>
        ),
      )}
    </div>
  );
}
