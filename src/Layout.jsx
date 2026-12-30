import {
  ArrowUp,
  Mail,
  MapPin,
  Phone,
  MessageCircle,
  UserRound,
} from "lucide-react";
import "./styles/footer.css";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { QuoteButton, path } from "./pages";
import { phone, recipient, track } from "./config";
import { QuoteForm } from "./forms";
import business from "./business.json" with { type: "json" };
const primary = {
  index: "Home",
  about: "About Us",
  services: "Services",
  machinery: "Machinery",
  projects: "Projects",
  gallery: "Gallery",
};
const extra = {
  clients: "Industries served",
  profile: "Company Profile",
  locations: "Service locations",
  process: "Borewell process",
  pricing: "Borewell pricing",
  knowledge: "Knowledge centre",
  faq: "FAQs",
  testimonials: "Customer feedback",
};
const contact = { contact: "Contact Us" };
function Brand() {
  return (
    <>
      <img src="/assets/mark.webp" alt="" />
      <span className="wordmark">
        MANASVI <small>INFRA ENGINEERING</small>
      </span>
    </>
  );
}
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
    if (expanded) nav.current.querySelector("a").focus({ preventScroll: true });
  }, [expanded]);
  useEffect(() => {
    function close(e) {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "keydown") {
        if (toggle.current.getAttribute("aria-expanded") === "true")
          toggle.current.focus();
        else if (extras.current.open)
          extras.current.querySelector("summary").focus();
      }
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
          <Brand />
        </Link>
        <nav
          aria-label="Main"
          onBlur={(event) => {
            if (
              event.relatedTarget &&
              !nav.current.contains(event.relatedTarget) &&
              event.relatedTarget !== toggle.current
            ) {
              extras.current.open = false;
              setExpanded(false);
            }
          }}
          id="links"
          ref={nav}
          className={expanded ? "open" : ""}
        >
          <Links group={primary} active={active} />
          <details className="extras" ref={extras}>
            <summary>
              More <i className="chevron-down" />
            </summary>
            <div>
              <Links group={extra} active={active} />
            </div>
          </details>
          <Links group={contact} active={active} />
        </nav>
        <button className="btn top" onClick={open}>
          <span className="wide">Request a Quote</span>
          <span className="short">Get a Quote</span>{" "}
          <i className="arrow-up-right" />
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

export function Footer({ open }) {
  return (
    <>
      <footer id="contact" className="site-footer">
        <div className="wrap">
          <div className="footer-cta">
            <h2>Let&rsquo;s discuss your project</h2>
            <div className="footer-actions">
              <a
                href={"https://wa.me/" + recipient}
                onClick={() => track("whatsapp_open", "footer")}
              >
                <MessageCircle size={20} />
                WhatsApp Enquiry
              </a>
              <QuoteButton open={open} />
            </div>
          </div>
          <div className="footer-columns">
            <div className="footer-company">
              <Link
                to="/"
                className="footer-logo"
                aria-label="Manasvi Infra Engineering home"
              >
                <Brand />
              </Link>
              <p>
                Trenchless engineering, drilling and underground utility
                installation across Maharashtra.
              </p>
              <Link to="/locations">
                <MapPin size={17} />
                Service locations
              </Link>
            </div>
            <div className="footer-links">
              <h3>Company</h3>
              <Links
                group={{
                  about: primary.about,
                  profile: extra.profile,
                  machinery: primary.machinery,
                  projects: primary.projects,
                  clients: extra.clients,
                  gallery: primary.gallery,
                }}
              />
            </div>
            <div className="footer-links">
              <h3>Resources</h3>
              <Links
                group={{
                  services: "All Services",
                  process: "Drilling Process",
                  pricing: "Borewell Pricing",
                  knowledge: "Knowledge Centre",
                  faq: "FAQs",
                  testimonials: "Customer Feedback",
                  privacy: "Privacy notice",
                }}
              />
            </div>
            <div className="footer-contact">
              <h3>
                <Link to="/contact">Contact Us</Link>
              </h3>
              <address>
                <div>
                  <UserRound />
                  {business.person}
                </div>
                <div>
                  <Phone />
                  <div>
                    {[phone, business.alternate].map((n) => (
                      <a
                        key={n}
                        href={"tel:+" + n}
                        onClick={() => track("call_click", "footer")}
                      >
                        +{n.slice(0, -10)} {n.slice(-10, -5)} {n.slice(-5)}
                      </a>
                    ))}
                  </div>
                </div>
                <div>
                  <Mail />
                  <a href={"mailto:" + business.email}>{business.email}</a>
                </div>
                <div>
                  <MapPin />
                  <span>{business.address}</span>
                </div>
                {business.mapsUrl && (
                  <a href={business.mapsUrl}>Get directions</a>
                )}
                {business.profileUrl && (
                  <a href={business.profileUrl}>Google Business Profile</a>
                )}
              </address>
            </div>
          </div>
          <div className="footer-bottom">
            <span>
              &copy; {new Date().getFullYear()} MANASVI INFRA ENGINEERING
            </span>
            <a
              href="https://webakoof.com/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Design by Webakoof
            </a>
            <a href="#home">
              Back to top <ArrowUp size={16} />
            </a>
          </div>
        </div>
      </footer>
      <div className="dock" role="navigation" aria-label="Quick contact">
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
      <div className="tag">MANASVI INFRA ENGINEERING</div>
      <h2 id="title">Request a quotation</h2>
      <QuoteForm service={service} />
    </dialog>
  );
}
