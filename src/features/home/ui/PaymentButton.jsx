import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LoaderCircle, X } from "lucide-react";
import { initiateSquadPayment } from "../services/paymentApi";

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
        callbackUrl: `${window.location.origin}/services`,
        metadata,
      });

      if (result.checkoutUrl) {
        window.location.href = result.checkoutUrl;
        return;
      }

      setReference(result.reference || "");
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

  function updateCustomer(field, value) {
    setCustomer((current) => ({
      ...current,
      [field]: value,
    }));
  }

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className={className}>
        {children}
      </button>
      {isOpen
        ? createPortal(
            <div
              ref={overlayRef}
              onMouseDown={(event) => {
                if (event.target === overlayRef.current) {
                  setIsOpen(false);
                }
              }}
              className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            >
              <form
                onSubmit={handleSubmit}
                className="w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-[0_30px_90px_rgba(15,23,42,0.28)]"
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
                    onClick={() => setIsOpen(false)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:text-slate-950"
                    aria-label="Close payment modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-6 space-y-4">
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
                </div>

                {error && (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                    {error}
                  </div>
                )}
                {reference && (
                  <div className="mt-4 rounded-2xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm font-semibold text-cyan-800">
                    Payment created with reference {reference}. Configure
                    Squad keys to receive a checkout URL.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading && <LoaderCircle className="h-4 w-4 animate-spin" />}
                  <span>{loading ? "Starting payment..." : "Continue to payment"}</span>
                </button>
              </form>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
