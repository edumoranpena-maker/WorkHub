/**
 * NameDialog.jsx — one-field dialog (new chapter / new document).
 * The form is a child mounted only while open, so its field resets for free.
 */
import { useState } from "react";
import Dialog, { fieldLabel, fieldInput, PrimaryButton, SecondaryButton } from "./Dialog.jsx";

function NameForm({ label, placeholder, confirmLabel, onConfirm, onClose }) {
  const [value, setValue] = useState("");
  const ok = value.trim().length > 0;
  const submit = (e) => { e.preventDefault(); if (ok) onConfirm(value.trim()); };
  return (
    <form onSubmit={submit}>
      <label style={fieldLabel} htmlFor="kn-name-input">{label}</label>
      <input id="kn-name-input" autoFocus value={value} onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder} maxLength={90} style={fieldInput} />
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 20 }}>
        <SecondaryButton onClick={onClose}>Cancelar</SecondaryButton>
        <PrimaryButton type="submit" disabled={!ok}>{confirmLabel}</PrimaryButton>
      </div>
    </form>
  );
}

export default function NameDialog({ open, title, label, placeholder, confirmLabel = "Crear", onConfirm, onClose, isDesktop }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} isDesktop={isDesktop} maxWidth={420}>
      <NameForm label={label} placeholder={placeholder} confirmLabel={confirmLabel} onConfirm={onConfirm} onClose={onClose} />
    </Dialog>
  );
}
