import { site, phone } from "./config";
import business from "./business.json" with { type: "json" };
import { path } from "./pages";
export function Metadata({ id, data }) {
  const url = site + path(id);
  const schema = {
    "@context": "https://schema.org",
    "@type": business.address ? "LocalBusiness" : "Organization",
    name: "MANASVI INFRA ENGINEERING",
    url: site || undefined,
    telephone: phone ? "+" + phone : undefined,
    address: business.address || undefined,
    hasMap: business.mapsUrl || undefined,
    sameAs: business.profileUrl ? [business.profileUrl] : undefined,
    areaServed: "Maharashtra, India",
    email: business.email,
  };
  return (
    <>
      <title>{data.title}</title>
      <meta name="description" content={data.description} />
      <meta property="og:title" content={data.title} />
      <meta property="og:description" content={data.description} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:site_name" content="MANASVI INFRA ENGINEERING" />
      {site && (
        <>
          <link rel="canonical" href={url} />
          <meta property="og:url" content={url} />
          <meta property="og:image" content={site + "/assets/hdd.jpg"} />
        </>
      )}
      {id === "index" && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replaceAll("<", "\\u003c"),
          }}
        />
      )}
    </>
  );
}
