import { Link } from "react-router-dom";
import pages from "./catalog.js";
import { Calculator, QuoteForm, MessageForm } from "./forms";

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
      Get a quotation <i className="arrow-right" />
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
function Services({ home }) {
  return (
    <section className="wrap section" id={home ? "services" : undefined}>
      {home && (
        <>
          <div className="tag">Our services</div>
          <h2>What does your site need?</h2>
        </>
      )}
      <div className="grid">
        {pages.index.cards.map(([slug, icon, name, desc]) => (
          <article key={slug}>
            <i className={icon} />
            <h3>{name}</h3>
            <p>{desc}</p>
            <Link to={path(slug)}>
              View service <i className="arrow-right" />
            </Link>
          </article>
        ))}
      </div>
      <More
        link={
          home
            ? ["services", "Explore all services"]
            : ["process", "How drilling works"]
        }
      />
    </section>
  );
}
function Home({ open }) {
  const data = pages.index;
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="intro">
            <div className="tag">Manasvi Borewell</div>
            <h1>
              Borewell Drilling
              <br />
              <span>You Can Trust.</span>
            </h1>
            <p>
              From groundwater surveys to deep drilling for homes, farms and
              businesses.
            </p>
            <div className="actions">
              <QuoteButton open={open} />
              <Link to="/services">
                Explore services <i className="arrow-right" />
              </Link>
            </div>
          </div>
        </div>
        <div className="photo" />
      </section>
      <div className="values">
        <div className="wrap">
          {data.values.map(([icon, name, desc]) => (
            <div key={name}>
              <i className={icon} />
              <div>
                <strong>{name}</strong>
                {desc}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Services home />
      <WellOptions />
      <section className="wash">
        <div className="wrap section">
          <div className="tag">Project gallery</div>
          <h2>Drilling in different settings</h2>
          <div className="gallery">
            {pages.projects.scenes.map(
              ({ photo, service, name, illustration }) => (
                <Link key={photo} to={path(service)}>
                  <img loading="lazy" src={"/assets/" + photo} alt="" />
                  <span>
                    {name}
                    {illustration && " · Illustration"}
                    <i className="arrow-up-right" />
                  </span>
                </Link>
              ),
            )}
          </div>

          <More link={["projects", "Explore the gallery"]} />
        </div>
      </section>
      <section className="wrap section split">
        <div>
          <div className="tag">{data.tag}</div>
          <h2>{data.section}</h2>
          <p>
            Check the drilling rate, casing and one-off charges for the survey,
            transport and flushing. Use the calculator to see how they add up.
          </p>
          <More link={data.links[0]} />
        </div>
        <div className="topics">
          {data.topics.map(([slug, name]) => (
            <Link to={path(slug)} key={slug}>
              {name}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
function Projects() {
  return (
    <section className="wrap section">
      {pages.projects.scenes.map(
        ({ name, text, alt, service, photo, illustration }, i) => (
          <div className="scene" key={name}>
            <img src={"/assets/" + photo} alt={alt} />
            <div>
              <div className="tag">
                Site 0{i + 1}
                {illustration && " · AI illustration"}
              </div>
              <h2>{name}</h2>
              <p>{text}</p>
              <More link={[service, "View site checklist"]} />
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
  const data = pages[id];
  return (
    <section className="wrap section split">
      <div>
        <div className="tag">{data.tag}</div>
        <h2>{data.section}</h2>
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
        {id === "contact" && <QuoteForm personRef={personRef} />}
        {(id === "locations" || id === "testimonials") && (
          <MessageForm coverage={id === "locations"} />
        )}
        <More link={data.links?.[1]} />
      </div>
    </section>
  );
}
export function Page(props) {
  const { id } = props,
    data = pages[id];
  if (id === "index") return <Home open={props.open} />;
  return (
    <>
      <section className="inside">
        <div className="wrap">
          <div className="tag">{data.label}</div>
          <h1>{data.heading}</h1>
          <p>{data.intro}</p>
        </div>
      </section>
      {id === "services" ? (
        <>
          <Services />
          <WellOptions />
        </>
      ) : id === "projects" ? (
        <Projects />
      ) : id === "knowledge" ? (
        <Articles />
      ) : (
        <Detail {...props} />
      )}
    </>
  );
}
