import { useCatalog } from "./Services";
import { ProjectGuide, Industries } from "./HomeSections";
import { Photos, useMedia, url, projectPhoto } from "./media";
import { ProjectVideos } from "./ProjectVideos";
import { useEffect, useState } from "react";
import { Contacts, OfficeDirections } from "./Contacts";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Layers,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import { Link } from "react-router-dom";
import pages from "./catalog.js";
import { Calculator, ContactForm, MessageForm } from "./forms";

export const path = (id) => (id === "index" ? "/" : "/" + id);
import business from "./business.json" with { type: "json" };
export function More({ link }) {
  if (!link) return null;
  return (
    <Link className="more" to={path(link[0])}>
      {link[1]} <i className="arrow-right" />
    </Link>
  );
}
export function QuoteButton({ open }) {
  return (
    <button className="btn" onClick={open}>
      Request a Quotation <i className="arrow-right" />
    </button>
  );
}
function WellOptions() {
  const guide = pages["well-options"];
  return (
    <section className="well-options">
      <div className="wrap section split">
        <div>
          <div className="tag">{guide.label}</div>
          <h2>{guide.heading}</h2>
          <p>{guide.intro}</p>
          <More link={["well-options", "See the full checklist"]} />
        </div>
        <div>
          {guide.steps.map(([name, text]) => (
            <details key={name} name="well-options">
              <summary>{name}</summary>
              <p>{text}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const disciplines = [
  [
    "Trenchless crossings",
    ["horizontal-directional-drilling", "micro-tunnelling", "auger-boring"],
  ],
  [
    "Borewell & drilling",
    ["borewell-drilling", "dth-drilling", "earthing-bore-drilling"],
  ],
  [
    "Underground utilities",
    [
      "underground-pipeline-installation",
      "pipe-jacking",
      "vertical-horizontal-drilling",
    ],
  ],
  [
    "Water management",
    ["rainwater-harvesting", "borewell-flushing", "dewatering"],
  ],
];
function Services({ home }) {
  const Heading = home ? "h3" : "h2";
  const { catalog: pages, extra } = useCatalog();
  const sections = extra.length
    ? [...disciplines, ["More services", extra.map((row) => row.slug)]]
    : disciplines;
  const media = useMedia();
  return (
    <section className="wrap section service-index" id="services">
      {home && <h2>Our services</h2>}
      <div className="disciplines">
        {sections.map(([title, ids]) => (
          <section key={title}>
            <Heading>{title}</Heading>
            {ids.map((id) => (
              <Link key={id} to={path(id)}>
                <div>
                  {!home && media("service-" + id).length > 0 && (
                    <img
                      className="service-photo"
                      src={url(media("service-" + id)[0].path)}
                      alt=""
                      loading="lazy"
                    />
                  )}
                  {pages[id].service}
                  {!home && <p>{pages[id].intro}</p>}
                </div>
                <ArrowUpRight size={18} />
              </Link>
            ))}
          </section>
        ))}
      </div>
    </section>
  );
}
function Crossing() {
  return (
    <section className="wrap crossing">
      <div>
        <div className="tag">Horizontal directional drilling</div>
        <h2>How we cross a road without cutting it open</h2>
        <p>
          We drill a pilot bore from one side of the road to the other, widen it
          and pull the pipe through. The crew works at the entry and exit
          points, leaving the road surface intact.
        </p>
        <More
          link={["horizontal-directional-drilling", "Planning a crossing"]}
        />
      </div>
      <figure>
        <img
          src="/assets/crossing.svg"
          alt="Side view of a bore curving below a road between a drill rig and the exit point"
        />
        <figcaption>
          Typical HDD road crossing &nbsp; / &nbsp; Not to scale
        </figcaption>
      </figure>
    </section>
  );
}
const slides = [
  [
    "hdd-1920.webp",
    "Trenchless drilling",
    "and underground",
    "pipelines",
    "Based in Panvel, we install utility lines and drill borewells across Maharashtra. We work with contractors, factories, farms and housing societies.",
  ],
  [
    "industry.webp",
    "Drilling for",
    "industrial sites",
    "and factories",
    "We drill through hard rock for water supply and prepare earthing bores to match your plant's electrical layout.",
  ],
  [
    "farm.webp",
    "Borewells for",
    "farms and",
    "housing societies",
    "We drill new wells, flush existing bores and replace submersible pumps. We also build recharge pits and wells for rainwater harvesting.",
  ],
];
function HomeBanner({ open }) {
  const media = useMedia();
  const [slide, setSlide] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [stopped, setStopped] = useState(false);
  const paused = reducedMotion || keyboardFocus || stopped;
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(motion.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion();
    updateVisibility();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (paused || hidden) return;
    const timer = window.setTimeout(
      () => setSlide((slide + 1) % slides.length),
      3000,
    );
    return () => window.clearTimeout(timer);
  }, [slide, paused, hidden]);

  return (
    <section
      className="hero"
      aria-label="Engineering highlights"
      aria-roledescription="carousel"
      onFocus={(event) => {
        if (
          event.target.matches(":focus-visible") &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setKeyboardFocus(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setKeyboardFocus(false);
      }}
    >
      {slides.map(([photo], index) => (
        <picture key={photo}>
          {index === 0 && !media("banner-0").length && (
            <source media="(max-width: 700px)" srcSet="/assets/hdd-960.webp" />
          )}
          <img
            className={index === slide ? "backdrop active" : "backdrop"}
            src={
              media("banner-" + index).length
                ? url(media("banner-" + index)[0].path)
                : "/assets/" + photo
            }
            alt=""
            fetchPriority={index === 0 ? "high" : "low"}
          />
        </picture>
      ))}
      <div className="wrap">
        <div className="intro" aria-live={paused ? "polite" : "off"}>
          <div className="tag">MANASVI INFRA ENGINEERING</div>
          <h1 className="banner-stack">
            {slides.map(([photo, first, second, last], index) => (
              <span key={photo} aria-hidden={index !== slide}>
                {first} <br />
                {second} <br />
                <span>{last}</span>
              </span>
            ))}
          </h1>
          <p className="banner-stack">
            {slides.map(([photo, , , , copy], index) => (
              <span key={photo} aria-hidden={index !== slide}>
                {copy}
              </span>
            ))}
          </p>
          <QuoteButton open={open} />
        </div>
        <div className="controls">
          <button
            aria-label="Previous slide"
            onClick={() =>
              setSlide((slide + slides.length - 1) % slides.length)
            }
          >
            <ArrowLeft />
          </button>
          {!reducedMotion && (
            <button
              type="button"
              aria-label={stopped ? "Resume slideshow" : "Pause slideshow"}
              onClick={() => setStopped(!stopped)}
            >
              {stopped ? <Play /> : <Pause />}
            </button>
          )}
          <button
            aria-label="Next slide"
            onClick={() => setSlide((slide + 1) % slides.length)}
          >
            <ArrowRight />
          </button>
          {!media("banner-" + slide).length && (
            <small>Equipment illustration</small>
          )}
        </div>
      </div>
    </section>
  );
}
function Home({ open }) {
  const { cards } = useCatalog();
  return (
    <>
      <HomeBanner open={open} />
      <section className="facts" aria-label="Company at a glance">
        <div className="wrap">
          <div>
            <Award aria-hidden="true" />
            <span>
              <strong>16+ years</strong> of industry experience
            </span>
          </div>
          <Link to="/services">
            <Layers aria-hidden="true" />
            <span>
              <strong>{cards.length} services</strong> across Maharashtra
            </span>
          </Link>
          <Link to="/contact">
            <MapPin aria-hidden="true" />
            <span>
              <strong>Panvel</strong> Head office
            </span>
          </Link>
        </div>
      </section>
      <Crossing />
      <div className="wash">
        <Services home />
      </div>
      <ProjectGuide />
      <Industries />
      {business.reviews.length > 0 && (
        <section className="wrap section">
          <h2>Customer feedback</h2>
          {business.reviews.slice(0, 3).map(({ author, text }) => (
            <blockquote key={author + text}>
              {text} <cite>{author}</cite>
            </blockquote>
          ))}
          <More link={["testimonials", "More feedback"]} />
        </section>
      )}
      <section className="wrap section split local-office">
        <div>
          <div className="tag">Palaspe, Panvel</div>
          <h2>Discuss your site with Shrikant Pawar</h2>
          <p>
            For a pipeline crossing, send the route drawing and pipe diameter.
            For a borewell, a location pin and a photo of the approach road are
            a good starting point.
          </p>
          <More link={["contact", "Request a quotation"]} />
        </div>
        <div className="topics">
          {[
            ["profile", "Company profile"],
            ["machinery", "Machinery and site access"],
            ["projects", "Project examples"],
            ["gallery", "Watch project videos"],
          ].map(([id, title]) => (
            <Link key={id} to={path(id)}>
              {title}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
function Projects() {
  const media = useMedia();
  return (
    <section className="wrap section">
      <More link={["gallery", "Watch project videos"]} />
      {pages.projects.scenes.map(
        ({ name, text, alt, service, photo, illustration }, i) => (
          <div className="scene" key={name}>
            {media("project-" + service).length ? (
              <Photos items={media("project-" + service)} title={name} />
            ) : (
              <img src={"/assets/" + photo} alt={alt} loading="lazy" />
            )}
            <div>
              <div className="tag">
                Example 0{i + 1}
                {illustration &&
                  !media("project-" + service).length &&
                  " · AI illustration"}
              </div>
              <h2>{name}</h2>
              <p>{text}</p>
              <More link={[service, "Explore service"]} />
            </div>
          </div>
        ),
      )}
    </section>
  );
}
function Articles() {
  return (
    <section className="wrap section reads">
      {pages.knowledge.articles.map(([slug, tag, title, description]) => (
        <article key={slug}>
          <div className="tag">{tag}</div>
          <h2>{title}</h2>
          <p>{description}</p>
          <More link={[slug, "Read article"]} />
        </article>
      ))}
    </section>
  );
}
function Detail({ id, open, personRef }) {
  const { catalog: pages, cards } = useCatalog();
  const media = useMedia();
  const data = pages[id];
  return (
    <section className="wrap section split">
      <div>
        <div className="tag">{data.tag}</div>
        <h2>{data.section}</h2>
        {data.service && (
          <Photos items={media("service-" + id)} title={data.service} />
        )}
        {id === "privacy" && <Contacts />}
        {id === "contact" && (
          <>
            {" "}
            <Contacts />
            <OfficeDirections />
          </>
        )}
        {id === "profile" && (
          <>
            <Contacts />
            <button className="btn" onClick={() => window.print()}>
              Print / Save as PDF
            </button>
          </>
        )}
        {id === "locations" &&
          business.areas.map((area) => (
            <More key={area.slug} link={[area.slug, area.name]} />
          ))}
        {id === "testimonials" &&
          business.reviews.map(({ author, text }) => (
            <blockquote key={author + text}>
              {text}
              <cite>{author}</cite>
            </blockquote>
          ))}
        {data.copy && <p>{data.copy}</p>}
        {(data.service || data.area) && (
          <>
            <QuoteButton open={open} />
            <br />
          </>
        )}
        <More link={data.links?.[0]} />
        {id === "pricing" && (
          <>
            <br />
            <QuoteButton open={open} />
          </>
        )}
        {id === "machinery" && (
          <figure>
            <img
              src="/assets/industry.webp"
              alt="Illustrated drilling equipment and support truck"
            />
            <figcaption>AI illustration of a drilling setup</figcaption>
          </figure>
        )}
      </div>
      <div>
        {id === "profile" && (
          <div className="topics">
            {cards.map(([id, , name]) => (
              <Link key={id} to={path(id)}>
                {name}
              </Link>
            ))}
          </div>
        )}
        {data.steps && (
          <ol>
            {data.steps.map(([name, text]) => (
              <li key={name}>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        )}
        {data.faq?.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        {id === "pricing" && <Calculator />}
        {id === "contact" && <ContactForm personRef={personRef} />}
        {(id === "locations" || id === "testimonials") && (
          <MessageForm coverage={id === "locations"} />
        )}
        <More link={data.links?.[1]} />
      </div>
    </section>
  );
}
export function Page(props) {
  const { catalog: pages } = useCatalog();
  const media = useMedia();
  const { id } = props,
    data = pages[id];
  if (id === "index") return <Home open={props.open} />;
  return (
    <>
      {id !== "gallery" && (
        <section className="inside">
          <div className="wrap">
            <div className="tag">{data.label}</div>
            <h1>{data.heading}</h1>
            <p>{data.intro}</p>
          </div>
        </section>
      )}
      {id === "services" ? (
        <>
          <Services />
          <WellOptions />
        </>
      ) : id === "projects" ? (
        <Projects />
      ) : id === "gallery" ? (
        <>
          {media("gallery").length > 0 && (
            <section className="wrap section gallery-uploads">
              <h1>Gallery</h1>
              <Photos items={media("gallery")} title="Site work" />
            </section>
          )}
          <ProjectVideos />
          <section className="wrap section">
            <h2>Project images</h2>
            <div className="gallery">
              {pages.projects.scenes.map((s) => (
                <a key={s.photo} href={projectPhoto(media, s)}>
                  <img src={projectPhoto(media, s)} alt="" loading="lazy" />
                  <span>
                    {s.name}
                    <i className="arrow-up-right" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        </>
      ) : id === "knowledge" ? (
        <Articles />
      ) : (
        <Detail {...props} />
      )}
    </>
  );
}
