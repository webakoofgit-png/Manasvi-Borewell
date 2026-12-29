import { useMedia, projectPhoto } from "./media";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Construction,
  Factory,
  Landmark,
  Building2,
  UtilityPole,
} from "lucide-react";
import pages from "./catalog.js";
import "./styles/home-sections.css";

const equipment = [
  [
    "Industrial site",
    "commercial",
    "Truck-mounted drilling rig",
    "Allow space for the rig to turn, the mast to rise and the compressor to park. A delivery schedule helps us plan access around operating shifts.",
    "machinery",
    "See machinery and equipment",
  ],
  [
    "Road crossing",
    "horizontal-directional-drilling",
    "Horizontal directional drilling rig",
    "The rig works from one side of the crossing. On the opposite side, we need enough room to join the pipe and line it up for the pullback.",
    "horizontal-directional-drilling",
    "Explore directional drilling",
  ],
  [
    "Housing society",
    "residential",
    "Compact drilling rig",
    "A smaller rig may fit through a society gate, but the turn into the courtyard can still be tight. A photo of the approach and the lowest balcony helps us assess the route.",
    "compact-drilling",
    "Check access for a compact rig",
  ],
  [
    "Farm",
    "agricultural",
    "Borewell rig and compressor",
    "A farm track can narrow at culverts and field gates. Mark the route from the main road and tell us which sections become soft after rain.",
    "agricultural",
    "Plan an agricultural borewell",
  ],
];
export function ProjectGuide() {
  const [selected, setSelected] = useState(0);
  const [, service, title, description, destination, label] =
    equipment[selected];
  const media = useMedia();
  const scene = pages.projects.scenes.find((item) => item.service === service);
  return (
    <section className="wrap home-block equipment-guide">
      <div className="tag">Machinery and access</div>
      <h2>Which rig fits your site?</h2>
      <div
        className="site-choices"
        role="group"
        aria-label="Choose a site type"
      >
        {equipment.map(([name], index) => (
          <button
            type="button"
            key={name}
            aria-pressed={selected === index}
            aria-controls="equipment-detail"
            onClick={() => setSelected(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        className="equipment-detail"
        id="equipment-detail"
        aria-live="polite"
      >
        <figure>
          <img
            loading="lazy"
            src={projectPhoto(media, scene)}
            alt={scene.name}
          />
          {projectPhoto(media, scene).startsWith("/") && (
            <figcaption>Site illustration</figcaption>
          )}
        </figure>
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
          <Link className="more" to={"/" + destination}>
            {label} <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
const sectorIcons = [Construction, Factory, Landmark, Building2, UtilityPole];
export function Industries() {
  return (
    <section className="industry-band">
      <div className="wrap home-block">
        <div className="industry-heading">
          <h2>Industries we serve</h2>
          <Link to="/clients">
            Client sectors <ArrowRight size={18} />
          </Link>
        </div>
        <div className="sector-list">
          {pages.clients.steps.map(([name, scope], index) => {
            const Icon = sectorIcons[index];
            return (
              <div key={name}>
                <Icon aria-hidden="true" size={34} strokeWidth={1.5} />
                <h3>{name}</h3>
                <p>{scope}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
