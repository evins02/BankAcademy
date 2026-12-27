"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { CheckCircle2 } from "lucide-react";

const N = "#0A1628";
const CY = "#00D4B8";

type Tab = "lernender" | "bank";

interface LF {
  vorname: string; nachname: string; email: string; nachricht: string;
}
interface BF {
  vorname: string; nachname: string; institution: string;
  funktion: string; email: string; anzahlLernende: string; nachricht: string;
}

const EMPTY_LF: LF = { vorname: "", nachname: "", email: "", nachricht: "" };
const EMPTY_BF: BF = { vorname: "", nachname: "", institution: "", funktion: "", email: "", anzahlLernende: "", nachricht: "" };

const inp = (err: boolean): React.CSSProperties => ({
  width: "100%", padding: "12px 16px", borderRadius: 10,
  border: `1.5px solid ${err ? "#ef4444" : "#e5e7eb"}`,
  fontSize: 14, color: "#111827", background: "#fff",
  outline: "none", boxSizing: "border-box", fontFamily: "inherit",
  transition: "border-color 0.15s",
});

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{label} *</label>
      {children}
      {error && <p style={{ margin: 0, fontSize: 12, color: "#ef4444" }}>{error}</p>}
    </div>
  );
}

export function ContactForms({ initialTab }: { initialTab?: Tab } = {}) {
  const { t: { contactForm: copy } } = useLanguage();
  const [tab, setTab] = useState<Tab>(initialTab ?? "bank");

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);
  const [lf, setLf] = useState<LF>(EMPTY_LF);
  const [bf, setBf] = useState<BF>(EMPTY_BF);
  const [errors, setErrors] = useState<Record<string, "required" | "invalidEmail">>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState(false);

  function switchTab(t: Tab) {
    setTab(t);
    setErrors({});
    setServerError(false);
  }

  function validate() {
    const e: typeof errors = {};
    const f = tab === "lernender" ? lf : bf;
    if (!f.vorname.trim()) e.vorname = "required";
    if (!f.nachname.trim()) e.nachname = "required";
    if (!f.email.trim()) e.email = "required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "invalidEmail";
    if (!f.nachricht.trim()) e.nachricht = "required";
    if (tab === "bank") {
      const b = bf;
      if (!b.institution.trim()) e.institution = "required";
      if (!b.funktion.trim()) e.funktion = "required";
      if (!b.anzahlLernende) e.anzahlLernende = "required";
    }
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(false);
    const v = validate();
    if (Object.keys(v).length > 0) { setErrors(v); return; }
    setErrors({});
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tab === "lernender" ? { type: "lernender", ...lf } : { type: "bank", ...bf }),
      });
      if (res.ok) {
        setSubmitted(true);
      } else {
        setServerError(true);
      }
    } catch {
      setServerError(true);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div style={{ textAlign: "center", padding: "48px 0" }}>
        <div style={{
          width: 80, height: 80, borderRadius: "50%",
          background: `${CY}20`,
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 24px",
          animation: "contactPopIn 0.4s cubic-bezier(0.175,0.885,0.32,1.275) both",
        }}>
          <CheckCircle2 size={40} color={CY} />
        </div>
        <h2 style={{ margin: "0 0 10px", fontSize: 22, fontWeight: 800, color: N }}>{copy.thanks}</h2>
        <p style={{ margin: 0, fontSize: 16, color: "#6b7280", lineHeight: 1.6 }}>
          {copy.reply}
        </p>
        <style>{`@keyframes contactPopIn{0%{transform:scale(.5);opacity:0}100%{transform:scale(1);opacity:1}}`}</style>
      </div>
    );
  }

  const setL = (k: keyof LF, v: string | boolean) => { setLf(f => ({ ...f, [k]: v })); setErrors(e => { const n = {...e}; delete n[k as string]; return n; }); };
  const setB = (k: keyof BF, v: string | boolean) => { setBf(f => ({ ...f, [k]: v })); setErrors(e => { const n = {...e}; delete n[k as string]; return n; }); };
  const g = tab === "lernender" ? lf : bf;
  const setG = tab === "lernender"
    ? (k: string, v: string | boolean) => setL(k as keyof LF, v)
    : (k: string, v: string | boolean) => setB(k as keyof BF, v);

  return (
    <div>
      {/* Tab bar */}
      <div style={{ display: "flex", borderBottom: "2px solid #e5e7eb", marginBottom: 32 }}>
        {(["lernender", "bank"] as Tab[]).map(t => {
          const active = tab === t;
          return (
            <button
              key={t}
              onClick={() => switchTab(t)}
              style={{
                flex: 1, padding: "12px 8px", border: "none", background: "none",
                fontSize: 13, fontWeight: active ? 700 : 500,
                color: active ? N : "#9ca3af", cursor: "pointer",
                borderBottom: `3px solid ${active ? CY : "transparent"}`,
                marginBottom: -2, transition: "all 0.2s",
              }}
            >
              {t === "lernender" ? copy.employeeTab : copy.bankTab}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <h2 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 800, color: N, letterSpacing: "-0.3px" }}>
          {tab === "bank" ? copy.pilot : copy.contact}
        </h2>

        {/* Vorname + Nachname */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label={copy.firstName} error={errors.vorname && copy[errors.vorname]}>
            <input type="text" value={g.vorname} onChange={e => setG("vorname", e.target.value)}
              style={inp(!!errors.vorname)} placeholder={copy.exampleFirstName} />
          </Field>
          <Field label={copy.lastName} error={errors.nachname && copy[errors.nachname]}>
            <input type="text" value={g.nachname} onChange={e => setG("nachname", e.target.value)}
              style={inp(!!errors.nachname)} placeholder={copy.exampleLastName} />
          </Field>
        </div>

        {/* Bank-only fields */}
        {tab === "bank" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Field label={copy.institution} error={errors.institution && copy[errors.institution]}>
              <input type="text" value={bf.institution} onChange={e => setB("institution", e.target.value)}
                style={inp(!!errors.institution)} placeholder={copy.exampleBank} />
            </Field>
            <Field label={copy.role} error={errors.funktion && copy[errors.funktion]}>
              <input type="text" value={bf.funktion} onChange={e => setB("funktion", e.target.value)}
                style={inp(!!errors.funktion)} placeholder={copy.exampleRole} />
            </Field>
          </div>
        )}

        {/* Email */}
        <Field label={tab === "bank" ? copy.workEmail : copy.email} error={errors.email && copy[errors.email]}>
          <input type="email" value={g.email} onChange={e => setG("email", e.target.value)}
            style={inp(!!errors.email)} placeholder={copy.exampleEmail} />
        </Field>

        {/* Bank: Anzahl Mitarbeitende */}
        {tab === "bank" && (
          <Field label={copy.headcount} error={errors.anzahlLernende && copy[errors.anzahlLernende]}>
            <select
              value={bf.anzahlLernende}
              onChange={e => setB("anzahlLernende", e.target.value)}
              style={{ ...inp(!!errors.anzahlLernende), cursor: "pointer" }}
            >
              <option value="">{copy.select}</option>
              <option value="1-50">1–50</option>
              <option value="51-200">51–200</option>
              <option value="201-500">201–500</option>
              <option value="500+">500+</option>
            </select>
          </Field>
        )}

        {/* Nachricht */}
        <Field label={tab === "bank" ? copy.request : copy.message} error={errors.nachricht && copy[errors.nachricht]}>
          <textarea
            value={g.nachricht} onChange={e => setG("nachricht", e.target.value)}
            style={{ ...inp(!!errors.nachricht), minHeight: 120, resize: "vertical" }}
            placeholder={tab === "bank" ? copy.pilotPlaceholder : copy.messagePlaceholder} rows={4}
          />
        </Field>

        {serverError && <p style={{ margin: 0, fontSize: 13, color: "#ef4444" }}>{copy.failure}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%", padding: "14px 24px", borderRadius: 100,
            fontSize: 15, fontWeight: 700,
            background: loading ? "#9ca3af" : N,
            color: "#fff", border: "none",
            cursor: loading ? "not-allowed" : "pointer",
            transition: "opacity 0.15s, transform 0.15s",
          }}
          onMouseEnter={e => { if (!loading) { e.currentTarget.style.opacity = "0.88"; e.currentTarget.style.transform = "scale(1.01)"; } }}
          onMouseLeave={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "scale(1)"; }}
        >
          {loading ? copy.sending : tab === "bank" ? copy.pilot + " →" : copy.contact + " →"}
        </button>
      </form>
    </div>
  );
}
