import { Link } from "react-router-dom";
import { phone, recipient, track } from "./config";
import business from "./business.json" with { type: "json" };
export function Contacts() {
  return (
    <address>
      <strong>{business.person}</strong>
      <br />
      {business.address}
      <br />
      {[phone, business.alternate].map((n) => (
        <a
          key={n}
          href={"tel:+" + n}
          onClick={() => track("call_click", "phone")}
        >
          +{n.slice(0, -10)} {n.slice(-10)}
        </a>
      ))}
      <a href={"mailto:" + business.email}>{business.email}</a>
      <a
        onClick={() => track("whatsapp_open", "contacts")}
        href={"https://wa.me/" + recipient}
      >
        WhatsApp Enquiry
      </a>
      <Link to="/locations">Service area · All Maharashtra</Link>
    </address>
  );
}

export function OfficeDirections() {
  const url =
    business.mapsUrl ||
    "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(business.address);
  return (
    <div className="notice">
      <a className="more" href={url}>
        {business.mapsUrl
          ? "Get directions"
          : "Search office address on Google Maps"}{" "}
        <i className="arrow-up-right" />
      </a>
      {!business.mapsUrl && (
        <p>
          Call before visiting to confirm the entrance near Balaji New English
          School.
        </p>
      )}
    </div>
  );
}
