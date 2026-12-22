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
      <a href={"https://wa.me/" + recipient}>WhatsApp Enquiry</a>
      <Link to="/locations">Service area · All Maharashtra</Link>
    </address>
  );
}

export function LandmarkMap() {
  return (
    <figure className="landmark-map">
      <iframe
        title="Map of Balaji New English School and Jr. College, Palaspe"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d943.3516149733126!2d73.12826226958055!3d18.957648467251015!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7e7080df19705%3A0xf0da4af385b78439!2sBalaji%20New%20English%20School%20And%20Jr.%20college%20Palaspe!5e0!3m2!1sen!2sin!4v1797929598244!5m2!1sen!2sin"
        width="600"
        height="450"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <figcaption>
        The map shows Balaji New English School and Jr. College, a landmark near
        our Palaspe office.
      </figcaption>
    </figure>
  );
}
