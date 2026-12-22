import content from "./content.json" with { type: "json" };
import business from "./business.json" with { type: "json" };
const pages = { ...content };
for (const { name, slug, details } of business.areas) {
  if (
    !name?.trim() ||
    !details?.trim() ||
    !/^area-[a-z0-9-]+$/.test(slug) ||
    pages[slug]
  )
    throw Error(
      "Each verified area needs a name, details and unique area- slug",
    );
  pages[slug] = {
    title: "Borewell drilling in " + name + " | MANASVI INFRA ENGINEERING",
    description: details,
    label: "Service area",
    heading: "Borewell drilling in " + name,
    intro: details,
    section: "Plan a site visit",
    tag: name,
    area: true,
    copy: "Include the nearest landmark and any limits on vehicle access in your request.",
    links: [
      ["services", "Explore services"],
      ["contact", "Request a quotation"],
    ],
  };
}
export default pages;
