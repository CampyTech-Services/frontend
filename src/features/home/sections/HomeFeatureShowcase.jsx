import {
  BellRing,
  BookOpenCheck,
  BriefcaseBusiness,
  ChevronRight,
  GraduationCap,
  Newspaper,
  Store,
} from "lucide-react";
import { Link } from "react-router-dom";

const featureItems = [
  {
    title: "Verified student account",
    text: "Keep admission details, school, course, saved stories, and marketplace activity in one profile.",
    icon: GraduationCap,
    to: "/student-portal",
  },
  {
    title: "Campus marketplace",
    text: "Browse public listings, then login to order or sell useful student products and services.",
    icon: Store,
    to: "/student-portal#marketplace",
  },
  {
    title: "Personalized updates",
    text: "Get news, scholarships, opportunities, and admission alerts matched to school and course.",
    icon: Newspaper,
    to: "/#personalized-news",
  },
  {
    title: "Consultant-ready operations",
    text: "Student records, email notices, payment tracking, courses, and admin feature switches stay in one workflow.",
    icon: BriefcaseBusiness,
    to: "/services#consultation-desk",
  },
];

export function HomeFeatureShowcase({ isStudentPlatformEnabled }) {
  return (
    <section className="border-b border-slate-200 bg-white px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-cyan-700">
              <BellRing className="h-4 w-4" />
              <span>CampyTech Student Hub</span>
            </div>
            <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              School news, admission help, marketplace, and opportunities in
              one student account
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
              CampyTech now works beyond a newsroom: students can verify email,
              save stories, track applications, sell products, buy resources,
              and receive updates that match their academic path.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/student-portal"
                className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
              >
                <span>{isStudentPlatformEnabled ? "Open student portal" : "Student portal"}</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <a
                href="#latest-stories"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <BookOpenCheck className="h-4 w-4" />
                <span>Read latest news</span>
              </a>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {featureItems.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.title}
                  to={feature.to}
                  className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 transition hover:-translate-y-0.5 hover:border-cyan-200 hover:bg-white hover:shadow-[0_18px_50px_rgba(14,116,144,0.10)]"
                >
                  <Icon className="h-6 w-6 text-cyan-700" />
                  <h2 className="mt-4 text-lg font-black text-slate-950">
                    {feature.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {feature.text}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
