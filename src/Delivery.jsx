import { useState } from "react";
import { phone, recipient, storage, track } from "./config";
import { message, validate, validEmail } from "./enquiries";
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
      e.nativeEvent.submitter?.value || (storage ? "save" : "chat");
    const fields = { kind };
    for (const [key, value] of new FormData(form)) fields[key] = value.trim();
    for (const input of form.querySelectorAll("[required]")) {
      if (!fields[input.name]) {
        input.setCustomValidity("Please enter more than spaces.");
        input.reportValidity();
        return;
      }
    }
    const chat = action === "chat" && recipient;
    const data = validate(fields, services);
    if (!data && (kind === "contact" || !chat)) {
      const badEmail = kind === "contact" && !validEmail(fields.email);
      const input = badEmail ? form.elements.email : form.elements.callback;
      input.setCustomValidity(
        badEmail
          ? "Enter a valid email address."
          : "Enter a phone number with 8 to 15 digits.",
      );
      input.reportValidity();
      input.setCustomValidity("");
      return;
    }
    if (chat) {
      window.open(
        "https://wa.me/" +
          recipient +
          "?text=" +
          encodeURIComponent(message(fields)),
        "_blank",
        "noopener,noreferrer",
      );
      track("whatsapp_open", kind);
      return;
    }
    if (!storage || sent) return;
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
        "Thank you. MANASVI INFRA ENGINEERING has received your " +
          (kind === "feedback" ? "feedback." : "enquiry."),
      );
      track("enquiry_saved", kind);
    } catch {
      setStatus("We could not confirm delivery. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      method="post"
      className={kind === "quote" ? "quote" : undefined}
      id={
        kind === "contact"
          ? "contact-form"
          : kind === "quote"
            ? undefined
            : kind
      }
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
            {kind !== "contact" && (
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
            )}
            <p>
              {kind !== "contact" && "To send directly, include your number. "}
              MANASVI INFRA ENGINEERING will store your details to handle this
              request.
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
            Online delivery is unavailable.
            {phone && <a href={"tel:+" + phone}> Call +{phone}</a>}
          </p>
        )}
      </fieldset>
      <output aria-live="polite">{status}</output>
    </form>
  );
}
