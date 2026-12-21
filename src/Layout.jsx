import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { More, QuoteButton, path } from "./pages";
import { phone, recipient, track } from "./config";
import { QuoteForm } from "./forms";
import business from "./business.json" with { type: "json" };
const primary = {
  index: "Home",
  services: "Services",
  projects: "Projects",
  pricing: "Pricing",
};
const extra = {
  about: "About us",
  machinery: "Machinery & technology",
  locations: "Service locations",
  process: "Our process",
  testimonials: "Customer feedback",
  knowledge: "Knowledge centre",
  faq: "FAQs",
};
const contact = { contact: "Contact" };
function Links({ group, active }) {
  return Object.entries(group).map(([key, name]) => (
    <Link
      key={key}
      to={path(key)}
      className={key === active ? "active" : undefined}
      aria-current={key === active ? "page" : undefined}
    >
      {name}
    </Link>
  ));
}
export function Header({ active, open }) {
  const [expanded, setExpanded] = useState(false);
  const extras = useRef(null),
    nav = useRef(null),
    toggle = useRef(null);
  useEffect(() => {
    function close(e) {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (
        !extras.current.contains(e.target) ||
        e.type === "keydown" ||
        e.target.closest("a")
      )
        extras.current.open = false;
      if (
        e.type === "keydown" ||
        e.target.closest("a") ||
        (!nav.current.contains(e.target) && !toggle.current.contains(e.target))
      )
        setExpanded(false);
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <header>
      <div className="wrap bar">
        <Link className="brand" to="/">
          <img src="/assets/mark.webp" alt="" />
          <img src="/assets/name.webp" alt="Manasvi Borewell" />
        </Link>
        <nav id="links" ref={nav} className={expanded ? "open" : ""}>
          <Links group={primary} active={active} />
          <details className="extras" ref={extras}>
            <summary>More</summary>
            <div>
              <Links group={extra} active={active} />
            </div>
          </details>
          <Links group={contact} active={active} />
        </nav>
        <button className="btn top" onClick={open}>
          Get a quote <i className="arrow-up-right" />
        </button>
        <button
          ref={toggle}
          id="toggle"
          aria-label="Menu"
          aria-controls="links"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <i className={expanded ? "x" : "menu"} />
        </button>
      </div>
    </header>
  );
}

export function Footer({ onContact, open }) {
  return (
    <>
      <footer id="contact">
        <div className="wrap">
          {phone && (
            <a
              onClick={() => track("call_click", "phone")}
              href={"tel:+" + phone}
            >
              +{phone}
            </a>
          )}
          <div>
            <div className="tag">Contact Manasvi Borewell</div>
            <h2>{onContact ? "Have questions?" : "Planning a borewell?"}</h2>
          </div>
          {onContact ? (
            <More link={["faq", "Read FAQs"]} />
          ) : (
            <QuoteButton open={open} />
          )}
          <a href="#home">Back to top ↑</a>
        </div>
        <div className="wrap business">
          {business.address && <address>{business.address}</address>}
          {business.mapsUrl && <a href={business.mapsUrl}>Get directions</a>}
          {business.profileUrl && (
            <a href={business.profileUrl}>Google Business Profile</a>
          )}
        </div>
        <div className="wrap directory">
          <Links group={{ ...primary, ...extra, ...contact }} />
        </div>
      </footer>
      <div className="dock">
        {phone ? (
          <a
            className="btn"
            onClick={() => track("call_click", "phone")}
            href={"tel:+" + phone}
          >
            <i className="phone" />
            Call now
          </a>
        ) : (
          <button className="btn" onClick={open}>
            <i className="clipboard-list" />
            Get a quote
          </button>
        )}
        {recipient && (
          <a
            className="btn green"
            onClick={() => track("whatsapp_open", "dock")}
            href={"https://wa.me/" + recipient}
          >
            <i className="message-circle" />
            WhatsApp
          </a>
        )}
      </div>
    </>
  );
}
export function QuoteDialog({ dialog, service }) {
  return (
    <dialog
      ref={dialog}
      aria-labelledby="title"
      onClick={(e) => {
        if (e.target !== dialog.current) return;
        const r = dialog.current.getBoundingClientRect();
        if (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        )
          dialog.current.close();
      }}
    >
      <button
        id="close"
        aria-label="Close"
        onClick={() => dialog.current.close()}
      >
        <i className="x" />
      </button>
      <div className="tag">Manasvi Borewell</div>
      <h2 id="title">Request a quotation</h2>
      <QuoteForm service={service} />
    </dialog>
  );
}
