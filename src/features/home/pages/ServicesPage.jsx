import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  GraduationCap,
  Plane,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { services, techCourses } from "../data/services";
import { getPublishedCourses } from "../services/homeApi";
import { bookPublicConsultation } from "../services/studentPortalApi";
import { PaymentButton } from "../ui/PaymentButton";

const serviceIcons = {
  graduation: GraduationCap,
  award: Award,
  briefcase: Briefcase,
  plane: Plane,
  book: BookOpen,
  file: FileText,
  shield: ShieldCheck,
};

const deliverySteps = [
  {
    title: "Choose a service",
    description:
      "Pick the support track that matches the student's current goal.",
  },
  {
    title: "Share your details",
    description:
      "Provide the documents or background information we need to start.",
  },
  {
    title: "Get guided support",
    description:
      "Receive structured help, feedback, and next actions from the team.",
  },
];

const darkCtaClassName =
  "inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white visited:text-white transition hover:bg-cyan-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 active:text-white";

const lightCtaClassName =
  "inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 visited:text-slate-950 transition hover:bg-cyan-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 active:text-slate-950";

const ghostCtaClassName =
  "inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300";

const bookingStorageKey = "campytech-consultation-bookings";
const consultationCalendarUrl =
  import.meta.env.VITE_CONSULTATION_CALENDAR_URL || "";
const consultationEmail =
  import.meta.env.VITE_CONSULTATION_EMAIL || "campytechltd@gmail.com";

function formatGoogleCalendarDate(date, time, offsetMinutes = 0) {
  if (!date) {
    return "";
  }

  const dateTime = new Date(`${date}T${time || "09:00"}:00`);
  dateTime.setMinutes(dateTime.getMinutes() + offsetMinutes);

  return dateTime.toISOString().replace(/[-:]/g, "").replace(".000", "");
}

function buildBookingMessage(booking) {
  return [
    "New CampyTech consultation request",
    "",
    `Name: ${booking.name || "Not provided"}`,
    `Contact: ${booking.contact || "Not provided"}`,
    `Service: ${booking.service || "General consultation"}`,
    `Preferred date: ${booking.date || "Not selected"}`,
    `Preferred time: ${booking.time || "Not selected"}`,
    "",
    `Goal: ${booking.goal || "Not provided"}`,
  ].join("\n");
}

function persistBookingRequest(booking) {
  try {
    const raw = window.localStorage.getItem(bookingStorageKey);
    const existing = raw ? JSON.parse(raw) : [];
    const next = [
      {
        ...booking,
        id: globalThis.crypto?.randomUUID?.() || `${Date.now()}`,
        createdAt: new Date().toISOString(),
      },
      ...(Array.isArray(existing) ? existing : []),
    ].slice(0, 25);

    window.localStorage.setItem(bookingStorageKey, JSON.stringify(next));
  } catch {
    // Booking still continues through email/calendar links.
  }
}

function ConsultationBookingPanel() {
  const [booking, setBooking] = useState({
    name: "",
    phone: "",
    address: "",
    email: "",
    courseSchool: "",
    waecResults: "",
    jambScore: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateBooking(field, value) {
    setBooking((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setBookingError("");

    try {
      await bookPublicConsultation({
        ...booking,
        jambScore: booking.jambScore || undefined,
      });
      persistBookingRequest(booking);
      setSubmitted(true);
    } catch (error) {
      setBookingError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to send booking request right now.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="consultation-desk"
      className="rounded-[2rem] bg-[linear-gradient(135deg,_#0891b2_0%,_#1d4ed8_100%)] p-6 text-white shadow-[0_24px_70px_rgba(8,145,178,0.24)] sm:p-8"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
        <CalendarCheck className="h-7 w-7" />
      </div>
      <h2 className="mt-5 text-3xl font-black tracking-tight">
        Book a consultation slot
      </h2>
      <p className="mt-3 text-sm leading-7 text-cyan-50 sm:text-base">
        Send the exact details CampyTech needs to follow up on admission or
        scholarship support.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100">
              Name
            </span>
            <input
              value={booking.name}
              onChange={(event) => updateBooking("name", event.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:ring-2 focus:ring-cyan-200"
            />
          </label>
          <label className="block">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100">
              Phone number
            </span>
            <input
              value={booking.phone}
              onChange={(event) => updateBooking("phone", event.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:ring-2 focus:ring-cyan-200"
            />
          </label>
          <label className="block">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100">
              Email
            </span>
            <input
              type="email"
              value={booking.email}
              onChange={(event) => updateBooking("email", event.target.value)}
              required
              className="mt-2 w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:ring-2 focus:ring-cyan-200"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100">
            Address
          </span>
          <textarea
            value={booking.address}
            onChange={(event) => updateBooking("address", event.target.value)}
            rows={3}
            required
            className="mt-2 w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:ring-2 focus:ring-cyan-200"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100">
              Course and school
            </span>
            <input
              value={booking.courseSchool}
              onChange={(event) =>
                updateBooking("courseSchool", event.target.value)
              }
              required
              className="mt-2 w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:ring-2 focus:ring-cyan-200"
            />
          </label>
          <label className="block">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100">
              JAMB score
            </span>
            <input
              type="number"
              value={booking.jambScore}
              onChange={(event) =>
                updateBooking("jambScore", event.target.value)
              }
              className="mt-2 w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:ring-2 focus:ring-cyan-200"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100">
            WAEC results
          </span>
          <textarea
            value={booking.waecResults}
            onChange={(event) =>
              updateBooking("waecResults", event.target.value)
            }
            rows={4}
            required
            className="mt-2 w-full rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition focus:ring-2 focus:ring-cyan-200"
          />
        </label>

        {submitted && (
          <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white">
            Request received. CampyTech can now follow up with your admission
            details.
          </div>
        )}
        {bookingError && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
            {bookingError}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={submitting} className={lightCtaClassName}>
            <span>{submitting ? "Sending..." : "Send booking request"}</span>
            <Send className="h-4 w-4" />
          </button>
          <PaymentButton
            productType="CONSULTATION"
            title="Consultation deposit"
            description={booking.courseSchool}
            amount={5000}
            metadata={booking}
            className={`${ghostCtaClassName} border-white/20 bg-white/10 text-white visited:text-white hover:bg-white/15 hover:text-white active:text-white`}
          >
            <span>Pay NGN 5,000 deposit</span>
            <ChevronRight className="h-4 w-4" />
          </PaymentButton>
          {consultationCalendarUrl && (
            <a
              href={consultationCalendarUrl}
              target="_blank"
              rel="noreferrer"
              className={`${ghostCtaClassName} border-white/20 bg-white/10 text-white visited:text-white hover:bg-white/15 hover:text-white active:text-white`}
            >
              <span>Open calendar</span>
              <ChevronRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </form>
    </section>
  );
}

function formatCoursePrice(course) {
  const amount = Number(course.price);

  if (!Number.isFinite(amount)) {
    return "Contact for pricing";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: course.currency || "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function ServiceCard({ service }) {
  const Icon = serviceIcons[service.icon] || Sparkles;

  return (
    <article className="group overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70 transition hover:-translate-y-1 hover:shadow-[0_30px_90px_rgba(15,23,42,0.12)]">
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${service.gradient} p-6 text-white`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.22),_transparent_40%),radial-gradient(circle_at_bottom_left,_rgba(255,255,255,0.18),_transparent_35%)]" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-white/15 backdrop-blur">
            <Icon className="h-7 w-7" />
          </div>
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-white/90">
            Service
          </span>
        </div>
        <h2 className="relative mt-6 text-2xl font-black tracking-tight">
          {service.title}
        </h2>
        <p className="relative mt-3 text-sm leading-7 text-white/85">
          {service.description}
        </p>
      </div>

      <div className="p-6">
        <div className="grid gap-4 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
              Starting Price
            </p>
            <p className="mt-2 text-lg font-black text-slate-950">
              {service.price}
            </p>
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">
              Typical Timeline
            </p>
            <p className="mt-2 text-lg font-black text-slate-950">
              {service.duration}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
            What Is Included
          </p>
          <ul className="mt-4 space-y-3">
            {service.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 text-sm leading-6 text-slate-600"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#consultation-desk" className={darkCtaClassName}>
            <span>Book This Service</span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            to="/#latest-stories"
            className={`${ghostCtaClassName} border-slate-200 text-slate-700 visited:text-slate-700 hover:bg-slate-50 hover:text-slate-950 active:text-slate-950`}
          >
            <span>Read Related Updates</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ServicesPage() {
  useDocumentTitle("CampyTech Gist | Student Services and Consultation");
  const [courses, setCourses] = useState(techCourses);

  useEffect(() => {
    let isMounted = true;

    getPublishedCourses()
      .then((publishedCourses) => {
        if (isMounted && publishedCourses.length) {
          setCourses(publishedCourses);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCourses(techCourses);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const totalFeatures = services.reduce(
    (total, service) => total + service.features.length,
    0,
  );

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-7xl overflow-hidden rounded-[2.75rem] bg-[linear-gradient(135deg,_#082f49_0%,_#0f172a_38%,_#0f766e_100%)] text-white shadow-[0_36px_120px_rgba(15,23,42,0.26)]">
        <div className="relative overflow-hidden px-6 py-10 sm:px-10 sm:py-14">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.32),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(20,184,166,0.2),_transparent_28%)]" />
          <div className="relative grid gap-10 xl:grid-cols-[minmax(0,1.15fr)_26rem] xl:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.24em] text-cyan-100">
                <Sparkles className="h-4 w-4" />
                <span>CampyTech Services</span>
              </div>

              <h1 className="mt-6 max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Guidance, applications, and student support packaged into one
                smart service desk.
              </h1>

              <p className="mt-6 max-w-3xl text-base leading-8 text-slate-200 sm:text-lg">
                From educational consultancy and scholarship support to NIN,
                CAC, certification, travel, and study-abroad processing, every
                service on this page is rendered from one data source so the
                catalog grows automatically when you add a new offer.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#services-catalog"
                  className={`${lightCtaClassName} px-6`}
                >
                  <span>Explore Services</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#consultation-desk"
                  className={`${ghostCtaClassName} border-white/20 bg-white/10 px-6 text-white visited:text-white hover:bg-white/15 hover:text-white active:text-white`}
                >
                  <span>Book Consultation</span>
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
              <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-100">
                  Live Catalog
                </p>
                <p className="mt-3 text-4xl font-black">{services.length}</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  active service tracks available to students right now.
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-100">
                  Support Points
                </p>
                <p className="mt-3 text-4xl font-black">{totalFeatures}</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  service features mapped directly from the data layer.
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-100">
                  Best Fit
                </p>
                <p className="mt-3 text-xl font-black">
                  Students, professionals, and business support
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  built for education, identity, registration, and travel needs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="services-catalog"
        className="mx-auto mt-10 max-w-7xl space-y-8"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-cyan-700">
              Service Catalog
            </p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-950">
              Every service below is driven by mapped data
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Add another object to the services dataset and this page expands on
            its own, including the hero count, service cards, and consultation
            flow.
          </p>
        </div>

        <div className="grid gap-7 lg:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      {/* <section
        id="tech-courses"
        className="mx-auto mt-10 max-w-7xl rounded-[2rem] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/70 sm:p-8"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-cyan-700">
              Tech Courses
            </p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-slate-950">
              Practical tech training for students
            </h2>
          </div>
          <a
            href="mailto:campytechltd@gmail.com?subject=Course enrollment"
            className={darkCtaClassName}
          >
            <span>Enroll by Email</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-cyan-700">
                  {String(course.level || "BEGINNER").replace("_", " ")}
                </span>
                <span className="text-sm font-black text-slate-950">
                  {formatCoursePrice(course)}
                </span>
              </div>
              <h3 className="mt-5 text-2xl font-black text-slate-950">
                {course.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {course.shortDescription}
              </p>
              <p className="mt-4 text-sm font-semibold text-cyan-700">
                {course.duration}
              </p>
              <ul className="mt-5 space-y-3">
                {(course.outcomes || []).slice(0, 4).map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-cyan-600" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-3">
                <PaymentButton
                  productType="COURSE"
                  productId={course.id}
                  title={course.title}
                  description={course.shortDescription}
                  amount={Number(course.price || 0)}
                  metadata={{
                    courseSlug: course.slug,
                    courseLevel: course.level,
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
                >
                  <span>Pay and enroll</span>
                  <ArrowRight className="h-4 w-4" />
                </PaymentButton>
                <a
                  href={`mailto:${consultationEmail}?subject=${encodeURIComponent(
                    `Course enquiry: ${course.title}`,
                  )}`}
                  className={`${ghostCtaClassName} border-slate-200 text-slate-700 visited:text-slate-700 hover:bg-white hover:text-slate-950 active:text-slate-950`}
                >
                  <span>Ask first</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section> */}

      <section className="mx-auto mt-10 max-w-7xl grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="rounded-[2rem] bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/70 sm:p-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-cyan-600" />
            <h2 className="text-2xl font-black text-slate-950">
              How the service desk works
            </h2>
          </div>
          <div className="mt-6 space-y-5">
            {deliverySteps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-950 text-sm font-black text-white">
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-black text-slate-950">
                    {step.title}
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <section className="rounded-[2rem] bg-[linear-gradient(145deg,_#ecfeff_0%,_#eff6ff_50%,_#f8fafc_100%)] p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)] ring-1 ring-cyan-100 sm:p-8">
            <div className="flex items-center gap-2">
              <Clock3 className="h-5 w-5 text-cyan-700" />
              <h2 className="text-2xl font-black text-slate-950">
                Service Snapshot
              </h2>
            </div>
            <ul className="mt-5 space-y-4 text-sm leading-7 text-slate-600 sm:text-base">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-cyan-600" />
                <span>
                  Services now cover educational consultancy, scholarship
                  support, legal registration, identity documents, and travel or
                  study-abroad help.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-cyan-600" />
                <span>
                  Pricing and timelines stay visible on every card so visitors
                  can compare quickly.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-cyan-600" />
                <span>
                  The services route is fully dynamic, so new service objects in
                  the dataset automatically render here without extra page code.
                </span>
              </li>
            </ul>
          </section>

          <ConsultationBookingPanel />
        </div>
      </section>
    </div>
  );
}
