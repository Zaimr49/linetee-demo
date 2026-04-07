import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../../../utils/api.js";
import { SpecialRequestsField } from "../SpecialRequestsField.jsx";
import { QuoteSuccessModal } from "../QuoteSuccessModal.jsx";

const FIELD_EASE = [0.22, 1, 0.36, 1];

const COUNTRIES = [
  "Austria",
  "Belgium",
  "Denmark",
  "Finland",
  "France",
  "Germany",
  "Ireland",
  "Italy",
  "Netherlands",
  "Norway",
  "Poland",
  "Portugal",
  "Spain",
  "Sweden",
  "Switzerland",
  "United Kingdom",
  "United States",
  "Canada",
  "Australia",
  "Pakistan",
  "India",
  "Other",
].sort((a, b) => a.localeCompare(b));

function emptyBilling() {
  return {
    companyName: "",
    addressLine1: "",
    addressLine2: "",
    zip: "",
    city: "",
    country: "",
    vat: "",
  };
}

function emptyShipping() {
  return {
    companyName: "",
    addressLine1: "",
    addressLine2: "",
    zip: "",
    city: "",
    country: "",
  };
}

function emptyContact() {
  return { name: "", phone: "", email: "" };
}

function billingToShipping(b) {
  return {
    companyName: b.companyName || "",
    addressLine1: b.addressLine1 || "",
    addressLine2: b.addressLine2 || "",
    zip: b.zip || "",
    city: b.city || "",
    country: b.country || "",
  };
}

function TextField({ label, required, value, onChange, disabled, error, type = "text", autoComplete }) {
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(String(value ?? "").trim());
  const isDisabled = Boolean(disabled);
  const floated = focused || hasValue || (isDisabled && hasValue) || Boolean(error);
  const showSkyOutline = !isDisabled && !error && (focused || hasValue);

  const borderClass = error
    ? "border-red-500"
    : isDisabled
      ? "border-neutral-300"
      : showSkyOutline
        ? "border-sky-400 shadow-[0_0_0_1px_rgba(56,189,248,0.25)]"
        : "border-neutral-200";

  const padClass = floated ? "pt-3.5 pb-2" : "py-2.5";

  const labelTone = error ? "text-red-500" : showSkyOutline ? "text-sky-500" : "text-neutral-500";

  const placeholder = floated ? "" : `${label}${required ? " *" : ""}`;

  return (
    <div>
      <div
        className={`relative overflow-visible rounded-full border transition-[border-color,box-shadow,padding-top,padding-bottom,background-color] duration-300 ease-out ${borderClass} ${padClass} ${
          isDisabled ? "bg-neutral-100" : "bg-white"
        }`}
      >
        <AnimatePresence initial={false}>
          {floated && (
            <motion.span
              key={`float-${label}`}
              initial={{ opacity: 0, top: 22, y: 0 }}
              animate={{ opacity: 1, top: 0, y: "-50%" }}
              exit={{ opacity: 0, top: 20, y: 0 }}
              transition={{ duration: 0.32, ease: FIELD_EASE }}
              className={`pointer-events-none absolute left-4 z-[1] bg-inherit px-1 text-[13px] font-medium ${labelTone}`}
            >
              {label}
              {required ? <span className="text-red-500"> *</span> : null}
            </motion.span>
          )}
        </AnimatePresence>
        <input
          type={type}
          autoComplete={autoComplete}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          className={`w-full bg-transparent px-4 text-[15px] leading-normal text-neutral-800 outline-none placeholder:text-neutral-400 disabled:cursor-not-allowed disabled:text-neutral-500 ${
            error && !hasValue && !focused ? "placeholder:text-red-400" : ""
          }`}
        />
      </div>
      {error ? <p className="mt-1.5 text-xs text-red-500">{error}</p> : null}
    </div>
  );
}

function CountrySelect({ label, required, value, onChange, disabled, error }) {
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(String(value ?? "").trim());
  const isDisabled = Boolean(disabled);
  const floated = focused || hasValue || (isDisabled && hasValue) || Boolean(error);
  const showSkyOutline = !isDisabled && !error && (focused || hasValue);

  const borderClass = error
    ? "border-red-500"
    : isDisabled
      ? "border-neutral-300"
      : showSkyOutline
        ? "border-sky-400 shadow-[0_0_0_1px_rgba(56,189,248,0.25)]"
        : "border-neutral-200";

  const padClass = floated ? "pt-3.5 pb-2" : "py-2.5";

  const labelTone = error ? "text-red-500" : showSkyOutline ? "text-sky-500" : "text-neutral-500";

  return (
    <div>
      <div
        className={`relative overflow-visible rounded-full border transition-[border-color,box-shadow,padding-top,padding-bottom,background-color] duration-300 ease-out ${borderClass} ${padClass} ${
          isDisabled ? "bg-neutral-100" : "bg-white"
        }`}
      >
        <AnimatePresence initial={false}>
          {floated && (
            <motion.span
              key="float-country"
              initial={{ opacity: 0, top: 22, y: 0 }}
              animate={{ opacity: 1, top: 0, y: "-50%" }}
              exit={{ opacity: 0, top: 20, y: 0 }}
              transition={{ duration: 0.32, ease: FIELD_EASE }}
              className={`pointer-events-none absolute left-4 z-[1] bg-inherit px-1 text-[13px] font-medium ${labelTone}`}
            >
              {label}
              {required ? <span className="text-red-500"> *</span> : null}
            </motion.span>
          )}
        </AnimatePresence>
        <select
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`w-full cursor-pointer appearance-none bg-transparent px-4 text-[15px] leading-normal outline-none disabled:cursor-not-allowed disabled:text-neutral-500 ${
            error && !hasValue ? "text-red-400" : hasValue ? "text-neutral-800" : "text-neutral-400"
          }`}
        >
          <option value="">{floated ? "Select country" : `Select country${required ? " *" : ""}`}</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c} className="text-neutral-800">
              {c}
            </option>
          ))}
        </select>
      </div>
      {error ? <p className="mt-1.5 text-xs text-red-500">{error}</p> : null}
    </div>
  );
}

function validateDelivery(billing, shipping, sameAsBilling, contact) {
  const errors = { billing: {}, shipping: {}, contact: {} };
  const t = (s) => String(s ?? "").trim();

  if (!t(billing.addressLine1)) {
    errors.billing.addressLine1 = "Address line 1 is a required field";
  }
  if (!t(billing.zip)) {
    errors.billing.zip = "Zip code is a required field";
  }
  if (!t(billing.city)) {
    errors.billing.city = "City is a required field";
  }
  if (!t(billing.country)) {
    errors.billing.country = "Country is a required field";
  }

  if (!sameAsBilling) {
    if (!t(shipping.addressLine1)) {
      errors.shipping.addressLine1 = "Address line 1 is a required field";
    }
    if (!t(shipping.zip)) {
      errors.shipping.zip = "Zip code is a required field";
    }
    if (!t(shipping.city)) {
      errors.shipping.city = "City is a required field";
    }
    if (!t(shipping.country)) {
      errors.shipping.country = "Country is a required field";
    }
  }

  if (!t(contact.name)) {
    errors.contact.name = "Name is a required field";
  }

  const hasErr =
    Object.keys(errors.billing).length > 0 ||
    Object.keys(errors.shipping).length > 0 ||
    Object.keys(errors.contact).length > 0;

  return hasErr ? errors : null;
}

export function DeliveryStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const d0 = draft.delivery || {};

  const [billing, setBilling] = useState(() => ({
    ...emptyBilling(),
    ...d0.billing,
  }));
  const [shipping, setShipping] = useState(() => ({
    ...emptyShipping(),
    ...d0.shipping,
  }));
  const [sameAsBilling, setSameAsBilling] = useState(Boolean(d0.sameAsBilling));
  const [contact, setContact] = useState(() => ({
    ...emptyContact(),
    ...d0.contact,
  }));
  const [specialRequests, setSpecialRequests] = useState(d0.specialRequests || "");
  const [attachments, setAttachments] = useState(draft.attachments || []);
  const [fieldErrors, setFieldErrors] = useState({
    billing: {},
    shipping: {},
    contact: {},
  });
  const [savingDraft, setSavingDraft] = useState(false);
  const [requestingQuote, setRequestingQuote] = useState(false);
  const [quoteSuccessOpen, setQuoteSuccessOpen] = useState(false);

  useEffect(() => {
    setAttachments(draft.attachments || []);
  }, [draft.attachments, draft._id]);

  const ship = sameAsBilling ? billingToShipping(billing) : shipping;

  const setBillingField = (key, v) => {
    setBilling((b) => ({ ...b, [key]: v }));
    setFieldErrors((e) => ({ ...e, billing: { ...e.billing, [key]: undefined } }));
  };

  const setShippingField = (key, v) => {
    if (sameAsBilling) return;
    setShipping((s) => ({ ...s, [key]: v }));
    setFieldErrors((e) => ({ ...e, shipping: { ...e.shipping, [key]: undefined } }));
  };

  const setContactField = (key, v) => {
    setContact((c) => ({ ...c, [key]: v }));
    setFieldErrors((e) => ({ ...e, contact: { ...e.contact, [key]: undefined } }));
  };

  const onSameAsBillingChange = (checked) => {
    if (checked) {
      setShipping(billingToShipping(billing));
      setSameAsBilling(true);
      setFieldErrors((e) => ({ ...e, shipping: {} }));
    } else {
      setShipping(billingToShipping(billing));
      setSameAsBilling(false);
    }
  };

  const buildPayload = (action) => ({
    action,
    billing,
    shipping: sameAsBilling ? billingToShipping(billing) : shipping,
    sameAsBilling,
    contact,
    specialRequests,
  });

  const saveDraft = async () => {
    setSavingDraft(true);
    try {
      const updated = await api.saveDelivery(draft._id, buildPayload("save"));
      onSaved(updated);
      setFieldErrors({ billing: {}, shipping: {}, contact: {} });
    } catch (err) {
      console.error(err);
    } finally {
      setSavingDraft(false);
    }
  };

  const requestQuote = async () => {
    const err = validateDelivery(billing, shipping, sameAsBilling, contact);
    if (err) {
      setFieldErrors(err);
      return;
    }
    setFieldErrors({ billing: {}, shipping: {}, contact: {} });
    setRequestingQuote(true);
    try {
      const updated = await api.saveDelivery(draft._id, buildPayload("quote"));
      onSaved(updated);
      setQuoteSuccessOpen(true);
    } catch (e) {
      console.error(e);
    } finally {
      setRequestingQuote(false);
    }
  };

  const dismissQuoteSuccess = () => {
    setQuoteSuccessOpen(false);
    navigate("/os?tab=sample");
  };

  const shipDisabled = sameAsBilling;
  const err = fieldErrors;

  return (
    <div className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-6 lg:p-8">
      <QuoteSuccessModal open={quoteSuccessOpen} onClose={dismissQuoteSuccess} />

      <h2 className="font-display text-4xl font-bold leading-tight text-neutral-900">
        Confirm shipping address
      </h2>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Billing */}
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="font-display text-lg font-bold text-neutral-900">Billing address</h3>
          <div className="mt-4 flex flex-col gap-4">
            <TextField
              label="Company or recipient's name"
              value={billing.companyName}
              onChange={(v) => setBillingField("companyName", v)}
              autoComplete="organization"
            />
            <TextField
              label="Address Line 1"
              required
              value={billing.addressLine1}
              onChange={(v) => setBillingField("addressLine1", v)}
              error={err.billing?.addressLine1}
              autoComplete="address-line1"
            />
            <TextField
              label="Address Line 2"
              value={billing.addressLine2}
              onChange={(v) => setBillingField("addressLine2", v)}
              autoComplete="address-line2"
            />
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Zip Code"
                required
                value={billing.zip}
                onChange={(v) => setBillingField("zip", v)}
                error={err.billing?.zip}
                autoComplete="postal-code"
              />
              <TextField
                label="City"
                required
                value={billing.city}
                onChange={(v) => setBillingField("city", v)}
                error={err.billing?.city}
                autoComplete="address-level2"
              />
            </div>
            <CountrySelect
              label="Country"
              required
              value={billing.country}
              onChange={(v) => setBillingField("country", v)}
              error={err.billing?.country}
            />
            <TextField
              label="VAT (Optional)"
              value={billing.vat}
              onChange={(v) => setBillingField("vat", v)}
              autoComplete="off"
            />
          </div>
        </div>

        {/* Delivery */}
        <div
          className={`rounded-2xl bg-white p-5 shadow-sm transition-colors ${
            shipDisabled ? "bg-neutral-50/90" : ""
          }`}
        >
          <h3 className="font-display text-lg font-bold text-neutral-900">Delivery details</h3>
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={sameAsBilling}
              onChange={(e) => onSameAsBillingChange(e.target.checked)}
              className="h-4 w-4 rounded accent-brand-accent"
            />
            <span className="text-[15px] font-medium text-neutral-800">Same as billing address</span>
          </label>

          <div className="mt-4 flex flex-col gap-4">
            <TextField
              label="Company or recipient's name"
              value={ship.companyName}
              onChange={(v) => setShippingField("companyName", v)}
              disabled={shipDisabled}
              autoComplete="shipping organization"
            />
            <TextField
              label="Address Line 1"
              required
              value={ship.addressLine1}
              onChange={(v) => setShippingField("addressLine1", v)}
              disabled={shipDisabled}
              error={!shipDisabled ? err.shipping?.addressLine1 : undefined}
              autoComplete="shipping address-line1"
            />
            <TextField
              label="Address Line 2"
              value={ship.addressLine2}
              onChange={(v) => setShippingField("addressLine2", v)}
              disabled={shipDisabled}
              autoComplete="shipping address-line2"
            />
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Zip Code"
                required
                value={ship.zip}
                onChange={(v) => setShippingField("zip", v)}
                disabled={shipDisabled}
                error={!shipDisabled ? err.shipping?.zip : undefined}
                autoComplete="shipping postal-code"
              />
              <TextField
                label="City"
                required
                value={ship.city}
                onChange={(v) => setShippingField("city", v)}
                disabled={shipDisabled}
                error={!shipDisabled ? err.shipping?.city : undefined}
                autoComplete="shipping address-level2"
              />
            </div>
            <CountrySelect
              label="Country"
              required
              value={ship.country}
              onChange={(v) => setShippingField("country", v)}
              disabled={shipDisabled}
              error={!shipDisabled ? err.shipping?.country : undefined}
            />
          </div>
        </div>

        {/* Contact + special requests */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h3 className="font-display text-lg font-bold text-neutral-900">Contact information</h3>
            <div className="mt-4 flex flex-col gap-4">
              <TextField
                label="Name"
                required
                value={contact.name}
                onChange={(v) => setContactField("name", v)}
                error={err.contact?.name}
                autoComplete="name"
              />
              <TextField
                label="Phone Number"
                value={contact.phone}
                onChange={(v) => setContactField("phone", v)}
                type="tel"
                autoComplete="tel"
              />
              <TextField
                label="Email"
                value={contact.email}
                onChange={(v) => setContactField("email", v)}
                type="email"
                autoComplete="email"
              />
            </div>
            <p className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-neutral-500">
              <svg
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <span>
                Your privacy is important to us. We will only contact you if there is an issue with
                your order.
              </span>
            </p>
          </div>

          <SpecialRequestsField
            value={specialRequests}
            onChange={setSpecialRequests}
            draftId={draft._id}
            step="delivery"
            attachments={attachments}
            onAttachmentsChange={setAttachments}
            rows={5}
            placeholder="Special requests or comments"
          />
        </div>
      </div>

      <div className="mt-10 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={saveDraft}
          disabled={savingDraft || requestingQuote}
          className="rounded-full border border-neutral-300 bg-white px-6 py-2.5 text-[15px] font-semibold text-neutral-800 shadow-sm transition hover:bg-neutral-50 disabled:opacity-50"
        >
          {savingDraft ? "Saving..." : "Save draft"}
        </button>
        <button
          type="button"
          onClick={requestQuote}
          disabled={savingDraft || requestingQuote}
          className="rounded-full bg-brand-accent px-7 py-2.5 text-[15px] font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 disabled:opacity-50"
        >
          {requestingQuote ? "Sending..." : "Request free quote →"}
        </button>
      </div>
    </div>
  );
}
