import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, LoaderCircle, RefreshCcw, X } from "lucide-react";
import {
  getPaymentStatus,
  initiateSquadPayment,
  verifySquadPayment,
} from "../services/paymentApi";

export function PaymentButton({
  productType,
  productId,
  title,
  description = "",
  amount,
  metadata,
  className,
  children,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [customer, setCustomer] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [status, setStatus] = useState("");
  const [checkingStatus, setCheckingStatus] = useState(false);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setReference("");
    setCheckoutUrl("");
    setStatus("");

    try {
      const result = await initiateSquadPayment({
        productType,
        productId,
        title,
        description,
        amount,
        customerName: customer.customerName,
        customerEmail: customer.customerEmail,
        customerPhone: customer.customerPhone,
        callbackUrl: `${window.location.origin}/payment`,
        metadata,
      });

      setReference(result.reference || "");
      setCheckoutUrl(result.checkoutUrl || "");
      setStatus(result.status || "INITIATED");
    } catch (paymentError) {
      setError(
        paymentError?.response?.data?.message ||
          paymentError?.message ||
          "Unable to start payment right now.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function checkPaymentStatus({ verify = false } = {}) {
    if (!reference) {
      return;
    }

    setCheckingStatus(true);
    setError("");

    try {
      const result = verify
        ? await verifySquadPayment(reference)
        : await getPaymentStatus(reference);
      setStatus(result.status || "");

      if (result.status === "PAID") {
        setCheckoutUrl("");
      }
    } catch (statusError) {
      setError(
        statusError?.response?.data?.message ||
          statusError?.message ||
          "Unable to check payment status right now.",
      );
    } finally {
      setCheckingStatus(false);
    }
  }

  function closePaymentModal() {
    if (reference) {
      checkPaymentStatus({ verify: true });
    }

    setIsOpen(false);
  }

  function updateCustomer(field, value) {
    setCustomer((current) => ({
      ...current,
      [field]: value,
    }));
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={className}
      >
        {children}
      </button>
      {isOpen
        ? createPortal(
            <div
              ref={overlayRef}
              onMouseDown={(event) => {
                if (event.target === overlayRef.current) {
                  closePaymentModal();
                }
              }}
              className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            >
              <div
                className="w-full max-w-3xl rounded-[2rem] bg-white p-6 shadow-[0_30px_90px_rgba(15,23,42,0.28)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                      Squad Checkout
                    </p>
                    <h2 className="mt-2 text-2xl font-black text-slate-950">
                      {title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Amount: NGN {Number(amount || 0).toLocaleString("en-NG")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closePaymentModal}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:text-slate-950"
                    aria-label="Close payment modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {checkoutUrl ? (
                  <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50">
                    <iframe
                      title="Squad payment checkout"
                      src={checkoutUrl}
                      className="h-[70vh] w-full bg-white"
                    />
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700">
                      Full name
                    </span>
                    <input
                      value={customer.customerName}
                      onChange={(event) =>
                        updateCustomer("customerName", event.target.value)
                      }
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700">
                      Email address
                    </span>
                    <input
                      type="email"
                      value={customer.customerEmail}
                      onChange={(event) =>
                        updateCustomer("customerEmail", event.target.value)
                      }
                      required
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700">
                      Phone number
                    </span>
                    <input
                      value={customer.customerPhone}
                      onChange={(event) =>
                        updateCustomer("customerPhone", event.target.value)
                      }
                      className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
                    />
                  </label>
                  </form>
                )}

                {error && (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                    {error}
                  </div>
                )}
                {reference && (
                  <div className="mt-4 rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-800">
                    Payment reference: {reference}
                    {status ? ` / Status: ${status}` : ""}
                  </div>
                )}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  {!checkoutUrl ? (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={loading}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading && (
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                      )}
                      <span>
                        {loading
                          ? "Starting payment..."
                          : "Continue to payment"}
                      </span>
                    </button>
                  ) : (
                    <a
                      href={checkoutUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Open in new tab</span>
                    </a>
                  )}
                  {reference ? (
                    <button
                      type="button"
                      onClick={() => checkPaymentStatus({ verify: true })}
                      disabled={checkingStatus}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-5 py-3 text-sm font-semibold text-cyan-800 transition hover:bg-cyan-100 disabled:opacity-60"
                    >
                      <RefreshCcw
                        className={`h-4 w-4 ${
                          checkingStatus ? "animate-spin" : ""
                        }`}
                      />
                      <span>
                        {checkingStatus ? "Checking..." : "Check status"}
                      </span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
