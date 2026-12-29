import { createContext, useContext, useEffect, useMemo, useState } from "react";
import pages from "./catalog.js";
import { enabled } from "./media";
const Catalog = createContext(null);
export function useCatalog() {
  return useContext(Catalog);
}
export function ServiceProvider({ children, initial }) {
  const [extra, setExtra] = useState(initial || []);
  const [loading, setLoading] = useState(enabled && !initial);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let request;
    async function refresh() {
      request?.abort();
      const current = (request = new AbortController());
      try {
        const response = await fetch("/api/services", {
          cache: "no-store",
          signal: current.signal,
        });
        if (!response.ok) throw Error();
        const rows = await response.json();
        if (!Array.isArray(rows)) throw Error();
        if (!current.signal.aborted) {
          setExtra(rows);
          setFailed(false);
        }
      } catch {
        if (!current.signal.aborted) setFailed(true);
      } finally {
        if (!current.signal.aborted) setLoading(false);
      }
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      request?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const value = useMemo(() => {
    const catalog = { ...pages },
      cards = [...pages.index.cards];
    for (const { name, slug, description } of extra) {
      const intro =
        description ||
        "Contact our Panvel office to discuss your site and request a quotation.";
      catalog[slug] = {
        heading: name,
        title: name + " | MANASVI INFRA ENGINEERING",
        label: "Engineering services",
        intro,
        description: description || name + " in Maharashtra. " + intro,
        service: name,
        tag: "Project planning",
        section: "Request a quotation",
        copy: "Send your site location, the work you need and your preferred dates.",
        links: [
          ["services", "All services"],
          ["contact", "Contact our team"],
        ],
      };
      cards.push([slug, null, name, intro]);
    }
    return { catalog, cards, extra, setExtra, loading, failed };
  }, [extra, loading, failed]);
  return <Catalog.Provider value={value}>{children}</Catalog.Provider>;
}
