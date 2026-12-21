import { useState } from "react";
import { phone, recipient, storage, track } from "./config";
import { message, validate } from "./enquiries";
import pages from "./content.json" with { type: "json" };
const services = pages.index.cards.map((card) => card[2]);

export function Enquiry({ kind, children }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const action =
      e.nativeEvent.submitter?.value ||
      (storage ? "save" : recipient ? "chat" : "copy");
    const fields = { kind };
    for (const [key, value] of new FormData(form)) fields[key] = value.trim();
    for (const input of form.querySelectorAll("[required]")) {
      if (!fields[input.name]) {
        input.setCustomValidity("Please enter more than spaces.");
        input.reportValidity();
        return;
      }
    }
    const text = message(fields);
    if (action === "copy") {
      try {
        await navigator.clipboard.writeText(text);
        setStatus("Copied. Your message has not been sent.");
      } catch {
        setStatus(text);
      }
      return;
    }
    if (action === "chat" && recipient) {
      window.open(
        "https://wa.me/" + recipient + "?text=" + encodeURIComponent(text),
        "_blank",
        "noopener,noreferrer",
      );
      track("whatsapp_open", kind);
      return;
    }
    if (!storage || sent) return;
    const data = validate(fields, services);
    if (!data) {
      const input = form.elements.callback;
      input.setCustomValidity("Enter a callback number with 8 to 15 digits.");
      input.reportValidity();
      // Copy and WhatsApp do not require a callback number.
      input.setCustomValidity("");
      return;
    }
    setBusy(true);
    setStatus("Sending…");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status !== 201 || !(await response.json()).saved)
        throw Error();
      setSent(true);
      setStatus(
        "Thank you. Manasvi Borewell has received your " +
          (kind === "feedback" ? "feedback." : "enquiry."),
      );
      track("enquiry_saved", kind);
    } catch {
      setStatus(
        "We could not confirm delivery. Please try again or copy your message.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      method="post"
      className={kind === "quote" ? "quote" : undefined}
      id={kind === "quote" ? undefined : kind}
      onInput={(e) => {
        e.target.setCustomValidity("");
        setStatus("");
        setSent(false);
      }}
      onSubmit={submit}
    >
      <fieldset disabled={busy}>
        {children}
        {storage && (
          <>
            <label>
              Callback number
              <input
                name="callback"
                type="tel"
                autoComplete="tel"
                maxLength={25}
                placeholder="For direct submissions"
              />
            </label>
            <p>
              To send directly, include your number. Manasvi Borewell will store
              your details to handle this request.
            </p>
            <button className="btn" type="submit" value="save" disabled={sent}>
              {sent
                ? "Received"
                : kind === "feedback"
                  ? "Send feedback"
                  : "Send enquiry"}
            </button>
          </>
        )}
        {recipient && (
          <>
            <p>Review your message in WhatsApp before sending.</p>
            <button className="btn green" type="submit" value="chat">
              <i className="message-circle" />
              Continue to WhatsApp
            </button>
          </>
        )}
        {!recipient && !storage && (
          <p>
            Online delivery is unavailable. Copy your message to share it
            directly.{phone && <a href={"tel:+" + phone}> Call +{phone}</a>}
          </p>
        )}
        <button type="submit" value="copy">
          Copy {kind === "feedback" ? "feedback" : "enquiry"}
        </button>
      </fieldset>
      <output aria-live="polite">{status}</output>
    </form>
  );
}
