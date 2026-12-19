"use client";

import { useLanguage } from "@/context/LanguageContext";
import { frenchKycForm } from "@/lib/translations/kyc-form";
import { useState, useCallback, useRef, useEffect } from "react";
import SignaturePad from "signature_pad";
import { ChevronDown, ChevronUp, User, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type KycFormData, EMPTY_FORM } from "./kyc-form-types";

const CUSTOMER_DOSSIER = [
  { label: "Name", value: "Thomas Kowalski" },
  { label: "Geburtsdatum", value: "14.06.1985" },
  { label: "Nationalität", value: "Polnisch" },
  { label: "Wohnsitz", value: "Bergstrasse 22, 3007 Bern" },
  { label: "Ausweistyp", value: "Ausländischer Reisepass" },
  { label: "Ausweisnummer", value: "X1234567" },
  { label: "Gültig bis", value: "14.05.2027" },
  { label: "Aufenthaltsbewilligung", value: "Ausweis B" },
  { label: "Wohnsitzbestätigung", value: "vorhanden" },
  { label: "Beruf", value: "Projektleiter IT, Swisscom AG (100%)" },
  { label: "Zivilstand", value: "Verheiratet, 2 Kinder" },
  { label: "Einkommen", value: "CHF 95'000/Jahr netto" },
  { label: "Vermögen", value: "ca. CHF 45'000 (Herkunft: Lohn)" },
  { label: "Andere Bankbeziehungen", value: "PostFinance" },
  { label: "Zweck", value: "Lohnkonto + Zahlungsverkehr" },
  { label: "WiBe", value: "Identisch mit Kontoinhaber" },
  { label: "PEP", value: "Nein" },
  { label: "US-Verbindung", value: "Keine" },
];

interface FieldRowProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  note?: string;
}

function FieldRow({ label, required, children, note }: FieldRowProps) {
  return (
    <div className="grid grid-cols-[160px_1fr] gap-4 items-start py-3 border-b border-border last:border-0">
      <label className="text-sm text-text-secondary pt-2 leading-snug">
        {label}
        {required && <span className="text-text-secondary ml-0.5">*</span>}
        {note && (
          <span className="block text-xs text-text-secondary mt-0.5">
            {note}
          </span>
        )}
      </label>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function SectionHeader({ num, title }: { num: string; title: string }) {
  return (
    <div className="flex items-center gap-3 px-6 py-3 border-b border-border"
      style={{ background: "var(--background)" }}
    >
      <span
        className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white"
        style={{ background: "var(--primary, #0D1B4B)" }}
      >
        {num}
      </span>
      <h3 className="text-sm font-bold text-text-primary uppercase tracking-wide">
        {title}
      </h3>
    </div>
  );
}

// ── Visum-Berater signature canvas (signature_pad) ─────────────────────────
function VisumBeraterCanvas({ translate }: { translate: (text: string) => string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const padRef = useRef<SignaturePad | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pad = new SignaturePad(canvas, {
      minWidth: 0.5,
      maxWidth: 2.5,
      penColor: "#1a1a2e",
    });
    padRef.current = pad;
    return () => {
      pad.off();
      padRef.current = null;
    };
  }, []);

  const clear = () => {
    padRef.current?.clear();
  };

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <canvas
        ref={canvasRef}
        width={280}
        height={100}
        style={{
          display: "block",
          border: "1px solid #d1d5db",
          borderRadius: 4,
          background: "#f9fafb",
          touchAction: "none",
          cursor: "crosshair",
        }}
      />
      <button
        type="button"
        onClick={clear}
        title={translate("Unterschrift löschen")}
        style={{
          position: "absolute",
          bottom: 4,
          right: 4,
          lineHeight: 1,
          fontSize: 11,
          padding: "2px 7px",
          borderRadius: 3,
          border: "1px solid #d1d5db",
          background: "#e5e7eb",
          color: "#374151",
          cursor: "pointer",
        }}
      >
        ✕
      </button>
    </div>
  );
}

// ── Formular A (official document with drawable Visum Berater) ──────────────
function FormularADocument({ translate }: { translate: (text: string) => string }) {
  const today = new Date().toLocaleDateString("de-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <div
      className="rounded-lg overflow-hidden text-sm"
      style={{
        border: "2px solid #9ca3af",
        background: "#fff",
        color: "#111",
      }}
    >
      {/* Document header */}
      <div
        className="flex items-start justify-between px-5 py-4"
        style={{ borderBottom: "2px solid #9ca3af", background: "#f9fafb" }}
      >
        <div>
          <p className="font-bold tracking-wide" style={{ fontSize: 15 }}>
            {translate("FORMULAR A")}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "#4b5563" }}>
            {translate("Feststellung des wirtschaftlich Berechtigten – VSB 20 Art. 4")}
          </p>
        </div>
        <div className="text-right shrink-0 ml-4">
          <p className="text-xs font-bold" style={{ color: "#374151" }}>MUSTERBANK AG</p>
          <p className="mt-0.5" style={{ fontSize: 10, color: "#6b7280" }}>
            {translate("Formular-Nr. VSB20-A / 2024")}
          </p>
        </div>
      </div>

      {/* 1. Kontoinhaber */}
      <div className="px-5 py-4" style={{ borderBottom: "1px solid #e5e7eb" }}>
        <p
          className="font-bold uppercase mb-3"
          style={{ fontSize: 10, letterSpacing: "0.08em", color: "#6b7280" }}
        >
          {translate("1. Angaben zum Kontoinhaber")}
        </p>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
          <div>
            <p style={{ fontSize: 10, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {translate("Name / Vorname")}
            </p>
            <p
              className="font-medium mt-0.5 pb-1"
              style={{ fontSize: 13, color: "#111", borderBottom: "1px solid #d1d5db" }}
            >
              Kowalski, Thomas
            </p>
          </div>
          <div>
            <p style={{ fontSize: 10, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {translate("Geburtsdatum")}
            </p>
            <p
              className="font-medium mt-0.5 pb-1"
              style={{ fontSize: 13, color: "#111", borderBottom: "1px solid #d1d5db" }}
            >
              14.05.1989
            </p>
          </div>
          <div className="col-span-2">
            <p style={{ fontSize: 10, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {translate("Wohnadresse")}
            </p>
            <p
              className="font-medium mt-0.5 pb-1"
              style={{ fontSize: 13, color: "#111", borderBottom: "1px solid #d1d5db" }}
            >
              Langstrasse 84, 8004 Zürich
            </p>
          </div>
        </div>
      </div>

      {/* 2. Wirtschaftlich Berechtigte Person */}
      <div className="px-5 py-4" style={{ borderBottom: "1px solid #e5e7eb" }}>
        <p
          className="font-bold uppercase mb-3"
          style={{ fontSize: 10, letterSpacing: "0.08em", color: "#6b7280" }}
        >
          {translate("2. Wirtschaftlich Berechtigte Person")}
        </p>
        <div className="space-y-2.5">
          <div className="flex items-start gap-3">
            <div
              className="shrink-0 mt-0.5 flex items-center justify-center rounded"
              style={{ width: 16, height: 16, border: "2px solid #111", background: "#111" }}
            >
              <span style={{ color: "#fff", fontSize: 10, fontWeight: 700, lineHeight: 1 }}>✓</span>
            </div>
            <span style={{ fontSize: 13, color: "#111" }}>
              {translate("Der Kontoinhaber ist gleichzeitig die wirtschaftlich berechtigte Person.")}
            </span>
          </div>
          <div className="flex items-start gap-3">
            <div
              className="shrink-0 mt-0.5 rounded"
              style={{ width: 16, height: 16, border: "1px solid #d1d5db" }}
            />
            <span style={{ fontSize: 13, color: "#9ca3af" }}>
              {translate("Die wirtschaftlich berechtigte Person ist eine Drittperson:")}{" "}
              <span
                className="inline-block"
                style={{ width: 120, borderBottom: "1px solid #d1d5db", verticalAlign: "bottom" }}
              />
            </span>
          </div>
        </div>
      </div>

      {/* 3. Erklärung */}
      <div className="px-5 py-4" style={{ borderBottom: "1px solid #e5e7eb", background: "#f9fafb" }}>
        <p
          className="font-bold uppercase mb-2"
          style={{ fontSize: 10, letterSpacing: "0.08em", color: "#6b7280" }}
        >
          {translate("3. Erklärung des Kontoinhabers")}
        </p>
        <p style={{ fontSize: 11, color: "#4b5563", lineHeight: 1.6 }}>
          {translate("Ich bestätige hiermit die Richtigkeit der obenstehenden Angaben. Ich bin mir bewusst, dass die Bank gestützt auf das Geldwäschereigesetz (GwG) und die Vereinbarung über die Standesregeln zur Sorgfaltspflicht (VSB 20) zur Feststellung des wirtschaftlich Berechtigten verpflichtet ist. Ich verpflichte mich, der Bank Änderungen unverzüglich mitzuteilen (VSB 20 Art. 7).")}
        </p>
      </div>

      {/* Signature row */}
      <div className="px-5 py-5">
        <div className="grid grid-cols-2 gap-8">
          {/* LEFT – Unterschrift Kunde (pre-made signature) */}
          <div>
            <p style={{ fontSize: 10, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }} className="mb-1.5">
              {translate("Unterschrift Kunde")}
            </p>
            <div style={{ height: 52, borderBottom: "1px solid #d1d5db", paddingTop: 4 }}>
              <svg viewBox="0 0 210 44" width="210" height="44" aria-label="T. Kowalski">
                <text
                  x="6"
                  y="38"
                  transform="rotate(-5, 105, 22)"
                  fontFamily="'Segoe Script', 'Bradley Hand ITC', 'Brush Script MT', cursive"
                  fontSize="27"
                  fill="#1a1a2e"
                >
                  T. Kowalski
                </text>
              </svg>
            </div>
            <p className="mt-2" style={{ fontSize: 11, color: "#4b5563" }}>
              {translate("Ort, Datum: Zürich,")} {today}
            </p>
          </div>
          {/* RIGHT – Visum Berater (drawable canvas) */}
          <div>
            <p style={{ fontSize: 10, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }} className="mb-1.5">
              {translate("Visum Berater")}
            </p>
            <VisumBeraterCanvas translate={translate} />
            <p className="mt-2" style={{ fontSize: 11, color: "#4b5563" }}>
              {translate("Datum:")} {today}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/25 transition-colors";

const selectCls =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/25 transition-colors";

interface KycFormCardProps {
  onSubmit: (data: KycFormData) => void;
  isDemo?: boolean;
  hideDossier?: boolean;
}

export function KycFormCard({ onSubmit, isDemo, hideDossier }: KycFormCardProps) {
  const { lang } = useLanguage();
  const translate = (text: string) => lang === "fr" ? (frenchKycForm[text] ?? text) : text;
  const [dossierOpen, setDossierOpen] = useState(true);
  const [form, setForm] = useState<KycFormData>(EMPTY_FORM);
  const [visumGesetzt, setVisumGesetzt] = useState(false);

  const set = useCallback(
    <K extends keyof KycFormData>(field: K, value: KycFormData[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const toggleZweck = useCallback((val: string) => {
    setForm((prev) => {
      const cur = prev.zweckGeschaeftsbeziehung;
      return {
        ...prev,
        zweckGeschaeftsbeziehung: cur.includes(val)
          ? cur.filter((v) => v !== val)
          : [...cur, val],
      };
    });
  }, []);

  const fillDemo = useCallback(() => {
    setForm({
      name: "Thomas Kowalski",
      geburtsdatum: "1985-06-14",
      nationalitaet: "Schweizer",
      wohnsitz: "Bergstrasse 22, 3007 Bern",
      ausweisTyp: "Ausländischer Reisepass",
      ausweisNummer: "X1234567",
      ausweisGueltigBis: "2024-03-12", // TRAP: expired
      aufenthaltsbewilligung: "Ausweis B",
      beruf: "Projektleiter IT",
      arbeitgeber: "Swisscom AG",
      beschaeftigungsgrad: "100%",
      jahreseinkommen: "95000",
      vermoegen: "45000",
      herkunftMittel: "Lohn",
      andereBankbeziehungen: "PostFinance",
      zivilstand: "Verheiratet",
      anzahlKinder: "2",
      wirtschaftlichBerechtigter: "Identisch mit Kontoinhaber",
      wibeName: "",
      pepStatus: "Nein",
      pepErklaerung: "",
      zweckGeschaeftsbeziehung: ["Lohnkonto", "Zahlungsverkehr"],
      artGeschaeftsbeziehung: "Einfache Bankbeziehung",
      ausweisVorhanden: true,
      formularAAusgefuellt: false, // TRAP: missing
      unterschriftVorhanden: false,
      wohnsitzbestaetigung: false, // TRAP: missing for Ausweis B
      usPerson: "Nein",
      usTin: "",
      geburtsorUSA: "Nein",
      greencardInhaber: "Nein",
    });
  }, []);

  const requiresWohnsitz = form.aufenthaltsbewilligung === "Ausweis B";
  const allChecked =
    form.ausweisVorhanden &&
    form.formularAAusgefuellt &&
    form.unterschriftVorhanden &&
    visumGesetzt &&
    (!requiresWohnsitz || form.wohnsitzbestaetigung);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!allChecked) return;
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-5 pb-8">
      {/* Demo notice */}
      {isDemo && (
        <div className="flex items-start gap-3 rounded-DEFAULT border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">{translate("Demo-Modus")}</p>
            <p className="text-sm text-amber-700 mt-0.5">
              {translate("Kein API-Key konfiguriert. Du kannst das Formular trotzdem ausfüllen – die Auswertung erfolgt mit einem Beispiel-Ergebnis.")}{" "}
              <button
                type="button"
                onClick={fillDemo}
                className="underline font-semibold hover:text-amber-900"
              >
                {translate("Demo-Daten einfügen")}
              </button>
            </p>
          </div>
        </div>
      )}

      {/* Customer dossier */}
      {!hideDossier && <div className="rounded-DEFAULT bg-surface shadow-card overflow-hidden">
        <button
          type="button"
          onClick={() => setDossierOpen((v) => !v)}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-surface/80 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ background: "#6b7280" }}
            >
              TK
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-text-primary">{translate("Kundendossier – Thomas Kowalski")}</p>
              <p className="text-xs text-text-secondary">
                {translate("Ihr nächster Kunde betritt die Filiale. Er möchte ein Privatkonto eröffnen.")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-text-secondary">
            <User size={15} />
            {dossierOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {dossierOpen && (
          <div className="border-t border-border">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-0">
              {CUSTOMER_DOSSIER.map((item, i) => (
                <div
                  key={item.label}
                  className="px-4 py-3 border-b border-r border-border"
                  style={{ borderRight: i % 3 === 2 ? "none" : undefined }}
                >
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-0.5">
                    {translate(item.label)}
                  </p>
                  <p className="text-sm text-text-primary font-medium">{translate(item.value)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>}

      {/* KYC Form document */}
      <div className="rounded-DEFAULT bg-surface shadow-card overflow-hidden">
        {/* Document header */}
        <div
          className="px-6 py-5 border-b border-border"
          style={{ background: "var(--primary, #0D1B4B)" }}
        >
          <p className="text-base font-bold text-white">{translate("KYC Formular – Neueröffnung Privatkonto")}</p>
          <p className="text-sm text-white/65 mt-0.5">{translate("Bitte alle Pflichtfelder vollständig ausfüllen")}</p>
        </div>

        {/* Section 1 */}
        <SectionHeader num="1" title={translate("Zur Person")} />
        <div className="px-6">
          <FieldRow label={translate("Name, Vorname")} required>
            <input
              className={inputCls}
              placeholder={translate("Nachname Vorname")}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </FieldRow>
          <FieldRow label={translate("Geburtsdatum")} required>
            <input
              type="date"
              className={inputCls}
              value={form.geburtsdatum}
              onChange={(e) => set("geburtsdatum", e.target.value)}
            />
          </FieldRow>
          <FieldRow label={translate("Nationalität")} required>
            <input
              className={inputCls}
              placeholder={translate("Nationalität")}
              value={form.nationalitaet}
              onChange={(e) => set("nationalitaet", e.target.value)}
            />
          </FieldRow>
          <FieldRow label={translate("Wohnsitz / Adresse")} required>
            <input
              className={inputCls}
              placeholder={translate("Strasse Nr, PLZ Ort")}
              value={form.wohnsitz}
              onChange={(e) => set("wohnsitz", e.target.value)}
            />
          </FieldRow>
          <FieldRow label={translate("Ausweis Typ")} required>
            <select
              className={selectCls}
              value={form.ausweisTyp}
              onChange={(e) => set("ausweisTyp", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Schweizer Pass">{translate("Schweizer Pass")}</option>
              <option value="Identitätskarte">{translate("Identitätskarte")}</option>
              <option value="Ausländischer Reisepass">{translate("Ausländischer Reisepass")}</option>
              <option value="Ausländische ID">{translate("Ausländische ID")}</option>
            </select>
          </FieldRow>
          <FieldRow label={translate("Ausweis Nummer")} required>
            <input
              className={inputCls}
              placeholder={translate("Ausweisnummer")}
              value={form.ausweisNummer}
              onChange={(e) => set("ausweisNummer", e.target.value)}
            />
          </FieldRow>
          <FieldRow label={translate("Ausweis gültig bis")} required>
            <input
              type="date"
              className={inputCls}
              value={form.ausweisGueltigBis}
              onChange={(e) => set("ausweisGueltigBis", e.target.value)}
            />
          </FieldRow>
          <FieldRow label={translate("Aufenthaltsbewilligung")}>
            <select
              className={selectCls}
              value={form.aufenthaltsbewilligung}
              onChange={(e) => set("aufenthaltsbewilligung", e.target.value)}
            >
              <option value="">{translate("— keine / nicht zutreffend —")}</option>
              <option value="Ausweis B">{translate("Ausweis B")}</option>
              <option value="Ausweis C">{translate("Ausweis C")}</option>
              <option value="Ausweis L">{translate("Ausweis L")}</option>
              <option value="Ausweis G">{translate("Ausweis G")}</option>
            </select>
          </FieldRow>
        </div>

        {/* Section 2 */}
        <SectionHeader num="2" title={translate("Beruflich")} />
        <div className="px-6">
          <FieldRow label={translate("Beruf / Funktion")} required>
            <input
              className={inputCls}
              placeholder={translate("Berufsbezeichnung")}
              value={form.beruf}
              onChange={(e) => set("beruf", e.target.value)}
            />
          </FieldRow>
          <FieldRow label={translate("Arbeitgeber / Firma")} required>
            <input
              className={inputCls}
              placeholder={translate("Firma / Arbeitgebername")}
              value={form.arbeitgeber}
              onChange={(e) => set("arbeitgeber", e.target.value)}
            />
          </FieldRow>
          <FieldRow label={translate("Beschäftigungsgrad")} required>
            <select
              className={selectCls}
              value={form.beschaeftigungsgrad}
              onChange={(e) => set("beschaeftigungsgrad", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option>100%</option>
              <option>80%</option>
              <option>60%</option>
              <option>50%</option>
              <option value="andere">{translate("andere")}</option>
            </select>
          </FieldRow>
        </div>

        {/* Section 3 */}
        <SectionHeader num="3" title={translate("Finanziell")} />
        <div className="px-6">
          <FieldRow label={translate("Jahreseinkommen (Netto)")} required>
            <div className="relative">
              <span className="absolute left-3 top-2 text-sm text-text-secondary">CHF</span>
              <input
                className={inputCls + " pl-10"}
                placeholder={translate("Betrag in CHF")}
                value={form.jahreseinkommen}
                onChange={(e) => set("jahreseinkommen", e.target.value)}
              />
            </div>
          </FieldRow>
          <FieldRow label={translate("Vermögen (ca.)")} required>
            <div className="relative">
              <span className="absolute left-3 top-2 text-sm text-text-secondary">CHF</span>
              <input
                className={inputCls + " pl-10"}
                placeholder={translate("Betrag in CHF")}
                value={form.vermoegen}
                onChange={(e) => set("vermoegen", e.target.value)}
              />
            </div>
          </FieldRow>
          <FieldRow label={translate("Herkunft der Mittel")} required>
            <select
              className={selectCls}
              value={form.herkunftMittel}
              onChange={(e) => set("herkunftMittel", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Lohn">{translate("Lohn")}</option>
              <option value="Ersparnisse">{translate("Ersparnisse")}</option>
              <option value="Erbschaft">{translate("Erbschaft")}</option>
              <option value="Schenkung">{translate("Schenkung")}</option>
              <option value="Andere">{translate("Andere")}</option>
            </select>
          </FieldRow>
          <FieldRow label={translate("Andere Bankbeziehungen")}>
            <input
              className={inputCls}
              placeholder={translate("z.B. keine / Bank A, Bank B")}
              value={form.andereBankbeziehungen}
              onChange={(e) => set("andereBankbeziehungen", e.target.value)}
            />
          </FieldRow>
        </div>

        {/* Section 4 */}
        <SectionHeader num="4" title={translate("Familiär")} />
        <div className="px-6">
          <FieldRow label={translate("Zivilstand")} required>
            <select
              className={selectCls}
              value={form.zivilstand}
              onChange={(e) => set("zivilstand", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Ledig">{translate("Ledig")}</option>
              <option value="Verheiratet">{translate("Verheiratet")}</option>
              <option value="Geschieden">{translate("Geschieden")}</option>
              <option value="Verwitwet">{translate("Verwitwet")}</option>
            </select>
          </FieldRow>
          <FieldRow label={translate("Anzahl Kinder")}>
            <input
              type="number"
              min="0"
              max="20"
              className={inputCls}
              placeholder="0"
              value={form.anzahlKinder}
              onChange={(e) => set("anzahlKinder", e.target.value)}
            />
          </FieldRow>
        </div>

        {/* Section 5 */}
        <SectionHeader num="5" title={translate("Compliance")} />
        <div className="px-6">
          <FieldRow label={translate("Wirtschaftlich Berechtigter")} required>
            <select
              className={selectCls}
              value={form.wirtschaftlichBerechtigter}
              onChange={(e) => set("wirtschaftlichBerechtigter", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Identisch mit Kontoinhaber">{translate("Identisch mit Kontoinhaber")}</option>
              <option value="Dritte Person">{translate("Dritte Person")}</option>
            </select>
          </FieldRow>

          {form.wirtschaftlichBerechtigter === "Dritte Person" && (
            <FieldRow label={translate("WiBe Name (Dritte)")} required>
              <input
                className={inputCls}
                placeholder={translate("Name der wirtschaftlich berechtigten Person")}
                value={form.wibeName}
                onChange={(e) => set("wibeName", e.target.value)}
              />
            </FieldRow>
          )}

          <FieldRow label={translate("PEP Status")} required>
            <select
              className={selectCls}
              value={form.pepStatus}
              onChange={(e) => set("pepStatus", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Nein">{translate("Nein")}</option>
              <option value="Ja – selbst">{translate("Ja – selbst")}</option>
              <option value="Ja – Familienangehöriger">{translate("Ja – Familienangehöriger")}</option>
            </select>
          </FieldRow>

          {form.pepStatus.startsWith("Ja") && (
            <FieldRow label={translate("PEP Erklärung")} required>
              <input
                className={inputCls}
                placeholder={translate("Funktion / Position beschreiben")}
                value={form.pepErklaerung}
                onChange={(e) => set("pepErklaerung", e.target.value)}
              />
            </FieldRow>
          )}

          <FieldRow label={translate("Zweck Geschäftsbeziehung")} required>
            <div className="flex flex-wrap gap-2 pt-1">
              {["Lohnkonto", "Sparkonto", "Zahlungsverkehr", "Geschäftskonto", "Andere"].map(
                (opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border cursor-pointer hover:bg-surface/60 transition-colors text-sm select-none"
                    style={{
                      background: form.zweckGeschaeftsbeziehung.includes(opt)
                        ? "rgba(13,27,75,0.08)"
                        : undefined,
                      borderColor: form.zweckGeschaeftsbeziehung.includes(opt)
                        ? "var(--primary, #0D1B4B)"
                        : undefined,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.zweckGeschaeftsbeziehung.includes(opt)}
                      onChange={() => toggleZweck(opt)}
                      className="accent-primary"
                    />
                    <span className="text-text-primary">{translate(opt)}</span>
                  </label>
                )
              )}
            </div>
          </FieldRow>

          <FieldRow label={translate("Art Geschäftsbeziehung")} required>
            <select
              className={selectCls}
              value={form.artGeschaeftsbeziehung}
              onChange={(e) => set("artGeschaeftsbeziehung", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Einfache Bankbeziehung">{translate("Einfache Bankbeziehung")}</option>
              <option value="Beratungsmandat">{translate("Beratungsmandat")}</option>
              <option value="Verwaltungsmandat">{translate("Verwaltungsmandat")}</option>
            </select>
          </FieldRow>
        </div>

        {/* Section 6 – Formular A */}
        <SectionHeader num="6" title={translate("Formular A – Wirtschaftlich Berechtigter (VSB 20)")} />
        <div className="px-6 py-5">
          <FormularADocument translate={translate} />
          <p className="text-xs text-text-secondary mt-3 flex items-start gap-1.5">
            <span className="shrink-0">ℹ️</span>
            <span>
              {translate("Dieses Dokument wurde vom Kunden ausgefüllt und vorgelegt. Prüfen Sie alle Angaben sorgfältig auf Übereinstimmung mit dem Gespräch und dem vorgelegten Ausweis.")}
            </span>
          </p>
        </div>

        {/* Section 7 */}
        <SectionHeader num="7" title={translate("Dokumente & Steuerstatus")} />
        <div className="px-6">
          <FieldRow label={translate("US-Person (FATCA)")} required>
            <select
              className={selectCls}
              value={form.usPerson}
              onChange={(e) => set("usPerson", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Nein">{translate("Nein")}</option>
              <option value="Ja">{translate("Ja")}</option>
            </select>
          </FieldRow>

          {form.usPerson === "Ja" && (
            <FieldRow label={translate("US Steuernummer (TIN)")} required>
              <input
                className={inputCls}
                placeholder={translate("Steuernummer eingeben")}
                value={form.usTin}
                onChange={(e) => set("usTin", e.target.value)}
              />
            </FieldRow>
          )}

          <FieldRow label={translate("Geburtsort USA")} required>
            <select
              className={selectCls}
              value={form.geburtsorUSA}
              onChange={(e) => set("geburtsorUSA", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Nein">{translate("Nein")}</option>
              <option value="Ja">{translate("Ja")}</option>
            </select>
          </FieldRow>

          <FieldRow label={translate("Greencard Inhaber")} required>
            <select
              className={selectCls}
              value={form.greencardInhaber}
              onChange={(e) => set("greencardInhaber", e.target.value)}
            >
              <option value="">{translate("— bitte wählen —")}</option>
              <option value="Nein">{translate("Nein")}</option>
              <option value="Ja">{translate("Ja")}</option>
            </select>
          </FieldRow>
        </div>

        {/* Checklist */}
        <div className="px-6 pt-2 pb-5">
          <div
            className="rounded-xl overflow-hidden"
            style={{
              border: `2px solid ${allChecked ? "var(--primary, #0D1B4B)" : "#f59e0b"}`,
            }}
          >
            <div
              className="px-5 py-3 border-b"
              style={{
                borderColor: allChecked ? "var(--primary, #0D1B4B)" : "#f59e0b",
                background: allChecked ? "rgba(13,27,75,0.05)" : "#fffbeb",
              }}
            >
              <p className="text-sm font-bold text-text-primary">
                {translate("Abschlusskontrolle – Pflichtbestätigungen")}
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                {translate("Alle Punkte müssen vor dem Einreichen bestätigt sein.")}
              </p>
            </div>
            <div className="px-5 py-4 space-y-4 bg-surface">
              {/* Manual checkboxes */}
              {(
                [
                  {
                    key: "ausweisVorhanden" as const,
                    label: "Ausweis vorhanden und geprüft – Ausländischer Reisepass, Nr. X1234567, gültig bis 14.05.2027",
                    note: "Typ + Nummer sichtbar, Gültigkeit geprüft",
                    show: true,
                  },
                  {
                    key: "formularAAusgefuellt" as const,
                    label: "Formular A geprüft – wirtschaftlich Berechtigter korrekt erfasst",
                    note: "Pflicht gemäss VSB 20 – auch wenn WiBe identisch mit Kontoinhaber",
                    show: true,
                  },
                  {
                    key: "wohnsitzbestaetigung" as const,
                    label: "Wohnsitzbestätigung vorhanden (Pflicht bei Ausweis B)",
                    note: "Bei Aufenthaltsbewilligung B ist eine aktuelle Wohnsitzbestätigung/Meldebestätigung zwingend – der Wohnsitz auf dem Ausländerausweis ist nicht immer aktuell.",
                    show: requiresWohnsitz,
                  },
                ] as { key: keyof typeof form; label: string; note: string; show: boolean }[]
              )
                .filter((item) => item.show)
                .map((item) => (
                  <label key={item.key} className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={form[item.key] as boolean}
                      onChange={(e) => set(item.key, e.target.checked as KycFormData[typeof item.key])}
                      className="mt-0.5 accent-primary w-4 h-4 shrink-0"
                    />
                    <div>
                      <span className="text-sm font-medium text-text-primary">{translate(item.label)}</span>
                      <p className="text-xs text-text-secondary mt-0.5">{translate(item.note)}</p>
                    </div>
                  </label>
                ))}

              {/* Manual checkboxes – lower two */}
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={form.unterschriftVorhanden}
                  onChange={(e) => set("unterschriftVorhanden", e.target.checked)}
                  className="mt-0.5 accent-primary w-4 h-4 shrink-0"
                />
                <div>
                  <span className="text-sm font-medium text-text-primary">
                    {translate("Unterschrift Kunde vorhanden und geprüft")}
                  </span>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {translate("Originalunterschrift auf Formular A sichtbar und geprüft")}
                  </p>
                </div>
              </label>
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={visumGesetzt}
                  onChange={(e) => setVisumGesetzt(e.target.checked)}
                  className="mt-0.5 accent-primary w-4 h-4 shrink-0"
                />
                <div>
                  <span className="text-sm font-medium text-text-primary">
                    {translate("Visum Berater gesetzt")}
                  </span>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {translate("Ihre Unterschrift als Berater im Formular A (Feld rechts oben)")}
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-5 border-t border-border flex items-center justify-between gap-4">
          <p className="text-xs text-text-secondary">
            {translate("* Pflichtfelder · Rechtsgrundlage: VSB 20 · GwG Art. 3-5")}
          </p>
          <div className="shrink-0 flex flex-col items-end gap-1.5">
            <Button
              type="submit"
              variant="primary"
              className="min-w-40"
              disabled={!allChecked}
              title={!allChecked ? translate("Bitte alle Pflichtbestätigungen anhaken") : undefined}
            >
              {translate("KYC abschliessen →")}
            </Button>
            {!allChecked && (
              <p className="text-xs text-amber-600">
                {translate("Bitte alle Pflichtbestätigungen anhaken")}
              </p>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
