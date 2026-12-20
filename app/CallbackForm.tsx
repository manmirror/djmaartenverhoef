"use client";

import { useState } from "react";

type Props = {
  heading: string;
  nameLabel: string;
  phoneLabel: string;
  buttonLabel: string;
  sendingLabel: string;
  successMessage: string;
  errorMessage: string;
  errorLinkLabel: string;
  /** Uitwijk als versturen niet lukt, bijvoorbeeld door een adblocker. */
  whatsappHref: string;
};

type Status = "idle" | "sending" | "success" | "error";

// Per oorzaak een eigen melding, zodat een bezoeker weet wat hij eraan kan doen
// en jij bij een storing meteen ziet waar het fout gaat.
const REASON_MESSAGES: Record<string, string> = {
  ratelimited:
    "Je hebt net al een verzoek gestuurd. Wacht even een kwartier, of",
  phone: "Dat telefoonnummer lijkt niet te kloppen. Controleer het even, of",
  incomplete: "Vul allebei de velden in, of",
};

export default function CallbackForm({
  heading,
  nameLabel,
  phoneLabel,
  buttonLabel,
  sendingLabel,
  successMessage,
  errorMessage,
  errorLinkLabel,
  whatsappHref,
}: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [reason, setReason] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    // Rechtstreeks uit het formulier lezen in plaats van uit de React-status.
    // Vult de browser velden automatisch in, dan komt dat niet altijd in die
    // status terecht en zou er leegte verstuurd worden.
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("naam") ?? ""),
      phone: String(data.get("telefoon") ?? ""),
      website: String(data.get("bedrijfsnaam") ?? ""),
    };

    setStatus("sending");
    try {
      const response = await fetch("/api/terugbellen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        // De server vertelt wát er misging; dat helpt bij het oplossen.
        const body = await response.json().catch(() => null);
        setReason(
          body?.detail
            ? `${body.error}: ${body.detail}`
            : (body?.error ?? `http-${response.status}`)
        );
        setStatus("error");
        return;
      }
      setStatus("success");
      form.reset();
    } catch {
      // De aanvraag kwam niet eens bij de server aan.
      setReason("netwerk");
      setStatus("error");
    }
  }

  // "Naam*" uit de content: het sterretje los tonen, met uitleg eronder.
  const clean = (label: string) => label.replace(/\*\s*$/, "").trim();
  const isRequired = (label: string) => /\*\s*$/.test(label);

  if (status === "success") {
    return (
      <div className="mf-callback">
        <h2 className="mf-callback-head">{heading}</h2>
        <p className="mf-callback-success" role="status">
          {successMessage}
        </p>
      </div>
    );
  }

  return (
    <form className="mf-callback" onSubmit={handleSubmit}>
      <h2 className="mf-callback-head">{heading}</h2>
      <div className="mf-callback-fields">
        <div className="mf-field">
          <label htmlFor="cb-naam">
            {clean(nameLabel)}
            {isRequired(nameLabel) && <span aria-hidden="true"> *</span>}
          </label>
          <input
            id="cb-naam"
            type="text"
            name="naam"
            autoComplete="name"
            required
          />
        </div>
        <div className="mf-field">
          <label htmlFor="cb-telefoon">
            {clean(phoneLabel)}
            {isRequired(phoneLabel) && <span aria-hidden="true"> *</span>}
          </label>
          <input
            id="cb-telefoon"
            type="tel"
            name="telefoon"
            inputMode="tel"
            autoComplete="tel"
            required
          />
        </div>
        {/* Onzichtbaar voor bezoekers; vult een bot dit in, dan negeren we het.
            De naam is bewust iets wat de browser niet automatisch invult. */}
        <input
          type="text"
          name="bedrijfsnaam"
          className="mf-honeypot"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
      </div>
      <p className="mf-callback-note">* verplicht</p>
      <button
        type="submit"
        className="mf-btn mf-btn-outline mf-callback-btn"
        disabled={status === "sending"}
      >
        {status === "sending" ? sendingLabel : buttonLabel}
      </button>
      {status === "error" && (
        <p className="mf-callback-error" role="alert">
          {REASON_MESSAGES[reason ?? ""] ?? errorMessage}{" "}
          <a href={whatsappHref} target="_blank" rel="noopener">
            {errorLinkLabel}
          </a>
          {reason && <span className="mf-callback-code"> (code: {reason})</span>}
        </p>
      )}
    </form>
  );
}
