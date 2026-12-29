import { useState } from "react";
import { useCatalog } from "./Services";
import { Enquiry } from "./Delivery";
import { estimate, extras, limits } from "./enquiries";
export function ContactForm({ personRef }) {
  const { person, email, place, message } = limits.contact;
  return (
    <Enquiry kind="contact">
      <label>
        Name
        <input
          ref={personRef}
          name="person"
          autoComplete="name"
          required
          maxLength={person}
        />
      </label>
      <label>
        Email address
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={email}
        />
      </label>
      <label>
        Phone number
        <input
          name="callback"
          type="tel"
          autoComplete="tel"
          required
          maxLength={25}
        />
      </label>
      <label>
        Location
        <input
          name="place"
          placeholder="Village or city"
          required
          maxLength={place}
        />
      </label>
      <label>
        Message
        <textarea name="message" rows={5} required maxLength={message} />
      </label>
    </Enquiry>
  );
}
export function QuoteForm({ service }) {
  const { cards } = useCatalog();
  return (
    <Enquiry kind="quote">
      <label>
        Your name
        <input name="person" autoComplete="name" required maxLength={70} />
      </label>
      <label>
        Site location
        <input
          name="place"
          placeholder="Village or city"
          required
          maxLength={100}
        />
      </label>
      <label>
        Service
        <select name="service" defaultValue={service || "Help me choose"}>
          <option>Help me choose</option>
          {cards.map(([id, , name]) => (
            <option key={id}>{name}</option>
          ))}
        </select>
      </label>
      <label>
        Project details (optional)
        <textarea name="notes" rows={2} maxLength={450} />
      </label>
    </Enquiry>
  );
}
export function MessageForm({ coverage }) {
  return (
    <Enquiry kind={coverage ? "coverage" : "feedback"}>
      <label>
        {coverage ? "Village or city" : "Your name"}
        <input name={coverage ? "town" : "customer"} required maxLength={80} />
      </label>
      <label>
        {coverage ? "District and state" : "Project location"}
        <input name={coverage ? "region" : "place"} required maxLength={100} />
      </label>
      <label>
        {coverage ? "Landmark or access details (optional)" : "Your experience"}
        <textarea
          name={coverage ? "landmark" : "review"}
          required={!coverage}
          rows={coverage ? 2 : 5}
          maxLength={coverage ? 300 : 800}
        />
      </label>
    </Enquiry>
  );
}
const fields = {
  depth: "Drilling depth (ft)",
  rate: "Drilling rate (₹ per ft)",
  casing: "Casing length (ft, optional)",
  price: "Casing rate (₹ per ft)",
  other: "Other charges (₹, optional)",
};
export function Calculator() {
  const [result, setResult] = useState("");
  function calculate(e) {
    e.preventDefault();
    const values = Object.fromEntries(
      [...new FormData(e.currentTarget)].map(([k, v]) => [k, Number(v)]),
    );
    setResult(estimate(values));
  }
  return (
    <form id="cost" onSubmit={calculate} onInput={() => setResult("")}>
      {Object.entries(fields).map(([name, label]) => {
        const required = name === "depth" || name === "rate";
        return (
          <label key={name}>
            {label}
            <input
              type="number"
              inputMode="decimal"
              name={name}
              required={required}
              min={required ? 0.01 : 0}
              max={10000000}
              step="0.01"
            />
          </label>
        );
      })}
      <details>
        <summary>Itemise extra charges (optional)</summary>
        <p>
          Enter totals in rupees. Leave out anything you already counted above.
        </p>
        {Object.entries(extras).map(([name, label]) => (
          <label key={name}>
            {label} (₹)
            <input
              type="number"
              inputMode="decimal"
              name={name}
              min="0"
              max="10000000"
              step="0.01"
            />
          </label>
        ))}
      </details>
      <button className="btn">Calculate total</button>
      <output aria-live="polite">{result}</output>
      <p>
        For planning only. MANASVI INFRA ENGINEERING has not quoted these rates.
      </p>
    </form>
  );
}
