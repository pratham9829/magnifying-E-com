"use client";

// Small form kit used with server actions + useActionState.
// state = { error?, fieldErrors?, values? } returned by the action.

export function Field({ label, name, type = "text", required, options, hint, state, defaultValue, placeholder, autoComplete, rows, inputMode, maxLength, children }) {
  const err = state?.fieldErrors?.[name];
  const value = state?.values?.[name] ?? defaultValue ?? "";
  const id = `f-${name}`;
  const common = { id, name, required, "aria-invalid": !!err, "aria-describedby": err ? `${id}-err` : hint ? `${id}-hint` : undefined };
  return (
    <div className={`field${err ? " invalid" : ""}`}>
      {label && <label htmlFor={id}>{label}{required && <span style={{ color: "var(--red)" }}> *</span>}</label>}
      {children ? children : options ? (
        <select {...common} defaultValue={value} key={`sel-${value}`}>
          {[{ value: "", label: "Select…" }, ...options.map((o) => (typeof o === "string" ? { value: o, label: o } : o))].map((o, i) => (
            <option key={`${i}-${o.value}`} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea {...common} defaultValue={value} key={value} placeholder={placeholder} rows={rows} maxLength={maxLength} />
      ) : (
        <input {...common} type={type} defaultValue={type === "password" ? undefined : value} key={type === "password" ? undefined : value} placeholder={placeholder} autoComplete={autoComplete} inputMode={inputMode} maxLength={maxLength} />
      )}
      {err ? <div className="err" id={`${id}-err`}>{err}</div> : hint ? <div className="hint" id={`${id}-hint`}>{hint}</div> : null}
    </div>
  );
}

export function FormError({ state }) {
  if (!state?.error) return null;
  return <div className="notice notice-err" role="alert">{state.error}</div>;
}

export function Submit({ pending, children, className = "btn btn-primary", pendingText = "Please wait…" }) {
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? <><span className="spinner" /> {pendingText}</> : children}
    </button>
  );
}
