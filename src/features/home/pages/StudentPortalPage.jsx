import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  BookOpenCheck,
  FileCheck2,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  MailCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import {
  bookConsultation,
  createMarketplaceListing,
  createMarketplaceOrder,
  getMyAdmissionApplications,
  getMyMarketplaceListings,
  getMyMarketplaceOrders,
  getMyMarketplaceSales,
  getPublicMarketplaceListings,
  getStudentProfile,
  getStudentToken,
  requestStudentEmailOtp,
  loginStudent,
  registerStudent,
  setStudentToken,
  submitAdmissionApplication,
} from "../services/studentPortalApi";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100";

const admissionFields = [
  ["surname", "Surname"],
  ["otherNames", "Other names as in JAMB"],
  ["stateOfOrigin", "State of origin"],
  ["lga", "Local government area"],
  ["homeAddress", "Home address", "textarea"],
  ["contactAddress", "Contact address", "textarea"],
  ["email", "Email address", "email"],
  ["phone", "Phone number"],
  ["schoolName", "School name"],
  ["course", "Course"],
  ["waecResults", "WAEC results", "textarea"],
  ["jambScore", "JAMB score", "number"],
  ["passportUrl", "Passport URL"],
  ["guardianName", "Guardian name"],
  ["guardianPhone", "Guardian phone"],
  ["guardianAddress", "Guardian address", "textarea"],
  ["guardianEmail", "Guardian email", "email"],
  ["guardianStateOrigin", "Guardian state of origin"],
  ["guardianLga", "Guardian LGA"],
  ["guardianRelationship", "Relationship with guardian"],
  ["nextOfKinName", "Next of kin name"],
  ["nextOfKinPhone", "Next of kin phone"],
  ["nextOfKinAddress", "Next of kin address", "textarea"],
  ["nextOfKinEmail", "Next of kin email", "email"],
  ["nextOfKinStateOrigin", "Next of kin state of origin"],
  ["nextOfKinLga", "Next of kin LGA"],
  ["nextOfKinRelationship", "Relationship with next of kin"],
];

const emptyAdmission = Object.fromEntries(
  admissionFields.map(([field]) => [field, ""]),
);

function Field({ label, value, type = "text", onChange }) {
  if (type === "textarea") {
    return (
      <label className="block">
        <span className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
          {label}
        </span>
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={3}
          className={`${inputClass} mt-2 resize-none`}
        />
      </label>
    );
  }

  return (
    <label className="block">
      <span className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} mt-2`}
      />
    </label>
  );
}

export function StudentPortalPage() {
  useDocumentTitle("Student Portal | CampyTech Gist");
  const [student, setStudent] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [authForm, setAuthForm] = useState({
    fullName: "",
    email: "",
    emailOtp: "",
    phone: "",
    password: "",
    schoolName: "",
    course: "",
  });
  const [otpState, setOtpState] = useState({
    sent: false,
    sending: false,
    devCode: "",
  });
  const [admissionForm, setAdmissionForm] = useState(emptyAdmission);
  const [applications, setApplications] = useState([]);
  const [consultation, setConsultation] = useState({
    name: "",
    phone: "",
    address: "",
    email: "",
    courseSchool: "",
    waecResults: "",
    jambScore: "",
  });
  const [marketplace, setMarketplace] = useState({
    title: "",
    description: "",
    price: "",
    currency: "NGN",
    resourceUrl: "",
  });
  const [myListings, setMyListings] = useState([]);
  const [publicListings, setPublicListings] = useState([]);
  const [marketplaceOrders, setMarketplaceOrders] = useState([]);
  const [marketplaceSales, setMarketplaceSales] = useState([]);

  const portalStats = useMemo(
    () => [
      { label: "Profile", value: student?.profileStatus || "Locked" },
      { label: "Applications", value: applications.length },
      { label: "Listings", value: myListings.length },
    ],
    [applications.length, myListings.length, student?.profileStatus],
  );

  useEffect(() => {
    loadPublicMarketplace();

    if (!getStudentToken()) {
      return;
    }

    loadProfile();
  }, []);

  async function loadPublicMarketplace() {
    try {
      const result = await getPublicMarketplaceListings();
      setPublicListings(Array.isArray(result?.items) ? result.items : []);
    } catch {
      setPublicListings([]);
    }
  }

  async function loadProfile() {
    try {
      const profile = await getStudentProfile();
      setStudent(profile);
      hydrateForms(profile);
      await Promise.all([loadApplications(), loadListings(), loadOrders()]);
    } catch {
      setStudentToken("");
    }
  }

  function hydrateForms(profile) {
    setAdmissionForm((current) => ({
      ...current,
      otherNames: profile.fullName || current.otherNames,
      email: profile.email || current.email,
      phone: profile.phone || current.phone,
      schoolName: profile.schoolName || current.schoolName,
      course: profile.course || current.course,
      stateOfOrigin: profile.stateOfOrigin || current.stateOfOrigin,
      lga: profile.lga || current.lga,
      homeAddress: profile.homeAddress || current.homeAddress,
      contactAddress: profile.contactAddress || current.contactAddress,
      waecResults: profile.waecResults || current.waecResults,
      passportUrl: profile.passportUrl || current.passportUrl,
    }));
    setConsultation((current) => ({
      ...current,
      name: profile.fullName || current.name,
      email: profile.email || current.email,
      phone: profile.phone || current.phone,
      courseSchool:
        profile.course || profile.schoolName
          ? `${profile.course || ""} ${profile.schoolName || ""}`.trim()
          : current.courseSchool,
      waecResults: profile.waecResults || current.waecResults,
    }));
  }

  async function loadApplications() {
    const result = await getMyAdmissionApplications();
    setApplications(Array.isArray(result?.items) ? result.items : []);
  }

  async function loadListings() {
    const result = await getMyMarketplaceListings();
    setMyListings(Array.isArray(result?.items) ? result.items : []);
  }

  async function loadOrders() {
    const [ordersResult, salesResult] = await Promise.all([
      getMyMarketplaceOrders(),
      getMyMarketplaceSales(),
    ]);
    setMarketplaceOrders(
      Array.isArray(ordersResult?.items) ? ordersResult.items : [],
    );
    setMarketplaceSales(
      Array.isArray(salesResult?.items) ? salesResult.items : [],
    );
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (authMode === "register" && !/^\d{4}$/.test(authForm.emailOtp.trim())) {
        throw new Error("Enter the 4 digit code sent to your email.");
      }

      const result =
        authMode === "login"
          ? await loginStudent(authForm)
          : await registerStudent(authForm);
      setStudent(result.student);
      hydrateForms(result.student);
      await Promise.all([loadApplications(), loadListings(), loadOrders()]);
      setMessage("Student portal is ready.");
    } catch (authError) {
      setError(
        authError?.response?.data?.message ||
          authError?.message ||
          "Unable to continue right now.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSendOtp() {
    const email = authForm.email.trim();
    setError("");
    setMessage("");

    if (!email) {
      setError("Enter your email before requesting a verification code.");
      return;
    }

    setOtpState((current) => ({ ...current, sending: true, devCode: "" }));

    try {
      const result = await requestStudentEmailOtp({
        email,
        purpose: "REGISTER",
      });
      setOtpState({
        sent: true,
        sending: false,
        devCode: result?.devCode || "",
      });
      setMessage("Verification code sent to your email.");
    } catch (otpError) {
      setOtpState((current) => ({ ...current, sending: false }));
      setError(
        otpError?.response?.data?.message ||
          otpError?.message ||
          "Unable to send verification code.",
      );
    }
  }

  async function handleAdmissionSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await submitAdmissionApplication({
        ...admissionForm,
        jambScore: admissionForm.jambScore || undefined,
      });
      await loadApplications();
      setMessage("Admission processing details submitted.");
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          "Unable to submit admission details.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleConsultationSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await bookConsultation({
        ...consultation,
        jambScore: consultation.jambScore || undefined,
      });
      setMessage("Consultation request submitted.");
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          "Unable to submit consultation request.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleMarketplaceSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await createMarketplaceListing(marketplace);
      await Promise.all([loadListings(), loadPublicMarketplace()]);
      setMarketplace({
        title: "",
        description: "",
        price: "",
        currency: "NGN",
        resourceUrl: "",
      });
      setMessage("Marketplace resource submitted for admin review.");
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          "Unable to submit marketplace listing.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleOrderListing(listing) {
    setError("");
    setMessage("");

    if (!student) {
      setAuthMode("login");
      setError("Login or create a student account before ordering from the marketplace.");
      return;
    }

    setLoading(true);

    try {
      await createMarketplaceOrder(listing.id, {
        contactPhone: student.phone || "",
        message: `I want to order ${listing.title}.`,
      });
      await loadOrders();
      setMessage("Marketplace order sent to the seller.");
    } catch (orderError) {
      setError(
        orderError?.response?.data?.message ||
          orderError?.message ||
          "Unable to create marketplace order.",
      );
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setStudentToken("");
    setStudent(null);
    setApplications([]);
    setMyListings([]);
    setMarketplaceOrders([]);
    setMarketplaceSales([]);
  }

  return (
    <section className="border-b border-slate-200 bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
          <aside className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                <LockKeyhole className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">
                  Student Portal
                </p>
                <h1 className="text-2xl font-black text-slate-950">
                  Admission, courses, marketplace
                </h1>
              </div>
            </div>

            {student ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="font-black text-slate-950">
                    {student.fullName}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {student.email}
                  </p>
                  <p className="mt-2 inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-cyan-700">
                    {student.profileStatus}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {portalStats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-slate-200 p-3"
                    >
                      <p className="text-xs font-semibold text-slate-500">
                        {stat.label}
                      </p>
                      <p className="mt-1 text-lg font-black text-slate-950">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log out</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-2 gap-2 rounded-full bg-slate-100 p-1">
                  {["login", "register"].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setAuthMode(mode)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${
                        authMode === mode
                          ? "bg-white text-slate-950 shadow-sm"
                          : "text-slate-500"
                      }`}
                    >
                      {mode === "login" ? "Login" : "Create account"}
                    </button>
                  ))}
                </div>
                {authMode === "register" ? (
                  <>
                    <Field
                      label="Full name"
                      value={authForm.fullName}
                      onChange={(value) =>
                        setAuthForm((current) => ({
                          ...current,
                          fullName: value,
                        }))
                      }
                    />
                    <Field
                      label="Phone"
                      value={authForm.phone}
                      onChange={(value) =>
                        setAuthForm((current) => ({ ...current, phone: value }))
                      }
                    />
                    <Field
                      label="School"
                      value={authForm.schoolName}
                      onChange={(value) =>
                        setAuthForm((current) => ({
                          ...current,
                          schoolName: value,
                        }))
                      }
                    />
                    <Field
                      label="Course"
                      value={authForm.course}
                      onChange={(value) =>
                        setAuthForm((current) => ({
                          ...current,
                          course: value,
                        }))
                      }
                    />
                  </>
                ) : null}
                <Field
                  label="Email"
                  type="email"
                  value={authForm.email}
                  onChange={(value) =>
                    setAuthForm((current) => ({ ...current, email: value }))
                  }
                />
                {authMode === "register" ? (
                  <div className="rounded-2xl border border-cyan-100 bg-cyan-50 p-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="flex-1">
                        <Field
                          label="4 digit email code"
                          value={authForm.emailOtp}
                          onChange={(value) =>
                            setAuthForm((current) => ({
                              ...current,
                              emailOtp: value.replace(/\D/g, "").slice(0, 4),
                            }))
                          }
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpState.sending || !authForm.email.trim()}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:opacity-50"
                      >
                        <MailCheck className="h-4 w-4" />
                        <span>{otpState.sending ? "Sending..." : "Send code"}</span>
                      </button>
                    </div>
                    {otpState.devCode ? (
                      <p className="mt-2 text-xs font-semibold text-cyan-800">
                        Dev code: {otpState.devCode}
                      </p>
                    ) : null}
                  </div>
                ) : null}
                <Field
                  label="Password"
                  type="password"
                  value={authForm.password}
                  onChange={(value) =>
                    setAuthForm((current) => ({ ...current, password: value }))
                  }
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-60"
                >
                  {loading ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : null}
                  <span>{authMode === "login" ? "Login" : "Create account"}</span>
                </button>
              </form>
            )}
            {message ? (
              <p className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                {message}
              </p>
            ) : null}
            {error ? (
              <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                {error}
              </p>
            ) : null}
          </aside>

          <div className="space-y-6">
            <section
              id="marketplace"
              className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="h-6 w-6 text-cyan-700" />
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">
                      Campus marketplace
                    </p>
                    <h2 className="text-2xl font-black text-slate-950">
                      Buy and sell student products
                    </h2>
                  </div>
                </div>
                <p className="max-w-xl text-sm leading-6 text-slate-500">
                  Everyone can browse listings. Ordering and selling require a
                  verified student account.
                </p>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {publicListings.length ? (
                  publicListings.map((listing) => (
                    <article
                      key={listing.id}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <p className="font-black text-slate-950">
                        {listing.title}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                        {listing.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-lg font-black text-slate-950">
                            {listing.currency || "NGN"}{" "}
                            {Number(listing.price || 0).toLocaleString("en-NG")}
                          </p>
                          <p className="text-xs font-semibold text-slate-500">
                            {listing.user?.schoolName || "Student seller"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOrderListing(listing)}
                          disabled={loading}
                          className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-50"
                        >
                          {student ? "Order" : "Login to order"}
                        </button>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-5 text-sm font-semibold text-slate-500 md:col-span-2">
                    No active marketplace listings yet.
                  </div>
                )}
              </div>
            </section>

            <form
              onSubmit={handleAdmissionSubmit}
              className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <FileCheck2 className="h-6 w-6 text-cyan-700" />
                <h2 className="text-2xl font-black text-slate-950">
                  Admission processing
                </h2>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {admissionFields.map(([field, label, type]) => (
                  <Field
                    key={field}
                    label={label}
                    type={type}
                    value={admissionForm[field]}
                    onChange={(value) =>
                      setAdmissionForm((current) => ({
                        ...current,
                        [field]: value,
                      }))
                    }
                  />
                ))}
              </div>
              <button
                type="submit"
                disabled={!student || loading}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <BadgeCheck className="h-4 w-4" />
                <span>Submit for processing</span>
              </button>
            </form>

            <div className="grid gap-6 xl:grid-cols-2">
              <form
                onSubmit={handleConsultationSubmit}
                className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <BookOpenCheck className="h-6 w-6 text-cyan-700" />
                  <h2 className="text-xl font-black text-slate-950">
                    Consultation booking
                  </h2>
                </div>
                <div className="mt-5 space-y-4">
                  {[
                    ["name", "Name"],
                    ["phone", "Phone number"],
                    ["address", "Address", "textarea"],
                    ["email", "Email", "email"],
                    ["courseSchool", "Course and school"],
                    ["waecResults", "WAEC results", "textarea"],
                    ["jambScore", "JAMB score", "number"],
                  ].map(([field, label, type]) => (
                    <Field
                      key={field}
                      label={label}
                      type={type}
                      value={consultation[field]}
                      onChange={(value) =>
                        setConsultation((current) => ({
                          ...current,
                          [field]: value,
                        }))
                      }
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={!student || loading}
                  className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-50"
                >
                  Book consultation
                </button>
              </form>

              <form
                onSubmit={handleMarketplaceSubmit}
                className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <Store className="h-6 w-6 text-cyan-700" />
                  <h2 className="text-xl font-black text-slate-950">
                    Student marketplace
                  </h2>
                </div>
                <div className="mt-5 space-y-4">
                  <Field
                    label="Resource title"
                    value={marketplace.title}
                    onChange={(value) =>
                      setMarketplace((current) => ({
                        ...current,
                        title: value,
                      }))
                    }
                  />
                  <Field
                    label="Description"
                    type="textarea"
                    value={marketplace.description}
                    onChange={(value) =>
                      setMarketplace((current) => ({
                        ...current,
                        description: value,
                      }))
                    }
                  />
                  <Field
                    label="Price"
                    type="number"
                    value={marketplace.price}
                    onChange={(value) =>
                      setMarketplace((current) => ({
                        ...current,
                        price: value,
                      }))
                    }
                  />
                  <Field
                    label="Resource URL"
                    value={marketplace.resourceUrl}
                    onChange={(value) =>
                      setMarketplace((current) => ({
                        ...current,
                        resourceUrl: value,
                      }))
                    }
                  />
                </div>
                <button
                  type="submit"
                  disabled={!student || loading}
                  className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-50"
                >
                  Submit listing
                </button>
              </form>
            </div>

            {applications.length ||
            myListings.length ||
            marketplaceOrders.length ||
            marketplaceSales.length ? (
              <section className="rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black text-slate-950">
                  Your activity
                </h2>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {applications.map((application) => (
                    <article
                      key={application.id}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <p className="font-black text-slate-950">
                        {application.schoolName} / {application.course}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Admission status: {application.status}
                      </p>
                    </article>
                  ))}
                  {myListings.map((listing) => (
                    <article
                      key={listing.id}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <p className="font-black text-slate-950">
                        {listing.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Marketplace status: {listing.status}
                      </p>
                    </article>
                  ))}
                  {marketplaceOrders.map((order) => (
                    <article
                      key={order.id}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <p className="font-black text-slate-950">
                        Order: {order.listing?.title || "Marketplace item"}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Order status: {order.status}
                      </p>
                    </article>
                  ))}
                  {marketplaceSales.map((order) => (
                    <article
                      key={order.id}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <p className="font-black text-slate-950">
                        Sale: {order.listing?.title || "Marketplace item"}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Buyer: {order.buyer?.fullName || "Student"} /{" "}
                        {order.status}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
