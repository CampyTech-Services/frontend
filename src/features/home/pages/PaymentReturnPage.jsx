import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, LoaderCircle, TriangleAlert } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { getPaymentStatus, verifySquadPayment } from "../services/paymentApi";

export function PaymentReturnPage() {
  useDocumentTitle("Payment status | CampyTech Gist");
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState({ loading: true, data: null, error: "" });
  const reference = useMemo(
    () =>
      searchParams.get("transaction_ref") ||
      searchParams.get("reference") ||
      searchParams.get("transactionRef") ||
      "",
    [searchParams],
  );

  useEffect(() => {
    let isMounted = true;

    async function loadStatus() {
      if (!reference) {
        setStatus({
          loading: false,
          data: null,
          error: "Payment reference was not returned by the checkout.",
        });
        return;
      }

      try {
        const result = await verifySquadPayment(reference).catch(() =>
          getPaymentStatus(reference),
        );

        if (isMounted) {
          setStatus({ loading: false, data: result, error: "" });
        }
      } catch (error) {
        if (isMounted) {
          setStatus({
            loading: false,
            data: null,
            error:
              error?.response?.data?.message ||
              error?.message ||
              "Unable to confirm payment status.",
          });
        }
      }
    }

    loadStatus();

    return () => {
      isMounted = false;
    };
  }, [reference]);

  const isPaid = status.data?.status === "PAID";

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-14 sm:px-6 lg:px-8">
      <div className="w-full rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
        {status.loading ? (
          <LoaderCircle className="mx-auto h-12 w-12 animate-spin text-cyan-700" />
        ) : isPaid ? (
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        ) : (
          <TriangleAlert className="mx-auto h-12 w-12 text-amber-600" />
        )}

        <h1 className="mt-5 text-3xl font-black text-slate-950">
          {status.loading
            ? "Checking payment..."
            : isPaid
              ? "Payment received"
              : "Payment status pending"}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600">
          {status.error ||
            `Reference ${status.data?.reference || reference} is currently ${status.data?.status || "pending"}.`}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/services"
            className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
          >
            Back to services
          </Link>
          <Link
            to="/student-portal"
            className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Open student portal
          </Link>
        </div>
      </div>
    </section>
  );
}
