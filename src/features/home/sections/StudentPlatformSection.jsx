import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BriefcaseBusiness,
  GraduationCap,
  HandCoins,
  Store,
  UserRoundCheck,
} from "lucide-react";
import {
  marketplaceResources,
  opportunityMatches,
  platformPillars,
} from "../data/studentPlatform";
import {
  calculateAdmissionSuccess,
  matchStudentOpportunities,
} from "../services/studentPlatformApi";
import { PaymentButton } from "../ui/PaymentButton";

const scoreWeights = {
  jamb: 0.45,
  olevel: 0.25,
  fit: 0.3,
};

function getAdmissionScore({ jambScore, olevelCredits, targetFit }) {
  const jamb = Math.min(Math.max(Number(jambScore) || 0, 0), 400) / 400;
  const credits = Math.min(Math.max(Number(olevelCredits) || 0, 0), 9) / 9;
  const fit = Number(targetFit) || 0.5;
  return Math.round(
    (jamb * scoreWeights.jamb +
      credits * scoreWeights.olevel +
      fit * scoreWeights.fit) *
      100,
  );
}

function getMatchedOpportunities(profile) {
  const text = `${profile.course} ${profile.interests}`.toLowerCase();
  const year = profile.year || "aspirant";

  return opportunityMatches
    .map((opportunity) => {
      const audienceMatch = opportunity.audience.some((keyword) =>
        text.includes(keyword),
      );
      const yearMatch = opportunity.year.includes(year);
      return {
        ...opportunity,
        score: (audienceMatch ? 65 : 25) + (yearMatch ? 25 : 0),
      };
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, 3);
}

export function StudentPlatformSection() {
  const [profile, setProfile] = useState({
    school: "",
    course: "",
    year: "aspirant",
    interests: "",
  });
  const [admission, setAdmission] = useState({
    jambScore: "",
    olevelCredits: "",
    targetFit: "0.6",
  });
  const [remoteMatches, setRemoteMatches] = useState(null);
  const [remoteAdmission, setRemoteAdmission] = useState(null);

  const localMatches = useMemo(() => getMatchedOpportunities(profile), [profile]);
  const localAdmissionScore = useMemo(
    () => getAdmissionScore(admission),
    [admission],
  );
  const matches = remoteMatches?.length ? remoteMatches : localMatches;
  const admissionScore = remoteAdmission?.score ?? localAdmissionScore;

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const result = await matchStudentOpportunities(profile, {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setRemoteMatches(Array.isArray(result?.items) ? result.items : null);
        }
      } catch {
        if (!controller.signal.aborted) {
          setRemoteMatches(null);
        }
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [profile]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const result = await calculateAdmissionSuccess(admission, {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setRemoteAdmission(result?.score !== undefined ? result : null);
        }
      } catch {
        if (!controller.signal.aborted) {
          setRemoteAdmission(null);
        }
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [admission]);

  function updateProfile(field, value) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  function updateAdmission(field, value) {
    setAdmission((current) => ({ ...current, [field]: value }));
  }

  return (
    <section
      id="student-platform"
      className="border-y border-slate-200 bg-white px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.24em] text-cyan-700">
              Student Operating System
            </p>
            <h2 className="mt-3 max-w-4xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">
              A practical profile, opportunity, and income layer for Nigerian
              students
            </h2>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            This is the first market-ready version: students get matched,
            admission leads convert into paid reports, sellers list resources,
            and brands can sponsor targeted opportunities.
          </p>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <section className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <UserRoundCheck className="h-6 w-6 text-cyan-700" />
              <h3 className="text-2xl font-black text-slate-950">
                Opportunity matching engine
              </h3>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <input
                value={profile.school}
                onChange={(event) => updateProfile("school", event.target.value)}
                placeholder="School or target school"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
              />
              <input
                value={profile.course}
                onChange={(event) => updateProfile("course", event.target.value)}
                placeholder="Course e.g. Nursing, Computer Science"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
              />
              <select
                value={profile.year}
                onChange={(event) => updateProfile("year", event.target.value)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
              >
                <option value="aspirant">Aspirant</option>
                <option value="100">100 level</option>
                <option value="200">200 level</option>
                <option value="300">300 level</option>
                <option value="400">400 level</option>
                <option value="500">500 level</option>
                <option value="graduate">Graduate</option>
              </select>
              <input
                value={profile.interests}
                onChange={(event) =>
                  updateProfile("interests", event.target.value)
                }
                placeholder="Interests e.g. scholarships, tech, business"
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-3">
              {matches.map((opportunity) => (
                <article
                  key={opportunity.id}
                  className="rounded-[1.5rem] border border-slate-200 bg-white p-5"
                >
                  <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-cyan-700">
                    {opportunity.score}% match
                  </span>
                  <h4 className="mt-4 text-lg font-black text-slate-950">
                    {opportunity.title}
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {opportunity.type} / {opportunity.value}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-slate-500">
                    Deadline: {opportunity.deadline}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-[2rem] bg-slate-950 p-6 text-white sm:p-7">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-6 w-6 text-cyan-300" />
              <h3 className="text-2xl font-black">Admission success score</h3>
            </div>
            <div className="mt-5 grid gap-3">
              <input
                type="number"
                value={admission.jambScore}
                onChange={(event) =>
                  updateAdmission("jambScore", event.target.value)
                }
                placeholder="JAMB score"
                className="rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none"
              />
              <input
                type="number"
                value={admission.olevelCredits}
                onChange={(event) =>
                  updateAdmission("olevelCredits", event.target.value)
                }
                placeholder="O'level credits"
                className="rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none"
              />
              <select
                value={admission.targetFit}
                onChange={(event) =>
                  updateAdmission("targetFit", event.target.value)
                }
                className="rounded-2xl border border-white/15 bg-white px-4 py-3 text-sm text-slate-950 outline-none"
              >
                <option value="0.35">Highly competitive school/course</option>
                <option value="0.6">Moderate competition</option>
                <option value="0.85">Flexible option</option>
              </select>
            </div>
            <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-white/10 p-5">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-100">
                Estimated chance
              </p>
              <p className="mt-2 text-5xl font-black">{admissionScore}%</p>
              <p className="mt-3 text-sm leading-6 text-slate-200">
                This is a fast estimate. A paid report can include target
                school, course, cut-off, document checklist, and next action.
              </p>
              {remoteAdmission?.recommendations?.length ? (
                <p className="mt-3 text-sm leading-6 text-cyan-100">
                  {remoteAdmission.recommendations[0]}
                </p>
              ) : null}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <PaymentButton
                productType="ADMISSION_REPORT"
                title="Admission success detailed report"
                description="Personalized admission probability report and action checklist."
                amount={2000}
                metadata={{ profile, admission, admissionScore }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-100"
              >
                <span>Buy report</span>
                <ArrowRight className="h-4 w-4" />
              </PaymentButton>
              <a
                href="/services#consultation-desk"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                <span>Book consultation</span>
              </a>
            </div>
          </section>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {marketplaceResources.map((resource) => (
            <article
              key={resource.id}
              className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm"
            >
              <Store className="h-6 w-6 text-cyan-700" />
              <h3 className="mt-4 text-xl font-black text-slate-950">
                {resource.title}
              </h3>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                {resource.description}
              </p>
              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="text-lg font-black text-slate-950">
                  NGN {resource.price.toLocaleString("en-NG")}
                </span>
                <PaymentButton
                  productType="MARKETPLACE"
                  productId={resource.id}
                  title={resource.title}
                  description={resource.description}
                  amount={resource.price}
                  metadata={{ source: "student-marketplace-mvp" }}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
                >
                  <span>Buy</span>
                </PaymentButton>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {platformPillars.map((pillar, index) => {
            const Icon = [BadgeCheck, BriefcaseBusiness, Award, HandCoins][index];
            return (
              <article
                key={pillar.title}
                className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5"
              >
                <Icon className="h-6 w-6 text-cyan-700" />
                <h3 className="mt-4 text-lg font-black text-slate-950">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </div>

        <section className="mt-6 rounded-[2rem] border border-cyan-100 bg-cyan-50 p-6 sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-cyan-700">
                Brand Revenue
              </p>
              <h3 className="mt-2 text-2xl font-black text-slate-950">
                Feature an opportunity to matched students
              </h3>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
                Schools, brands, employers, and scholarship providers can pay to
                feature offers inside the matching engine instead of buying
                broad social ads.
              </p>
            </div>
            <PaymentButton
              productType="FEATURED_OPPORTUNITY"
              title="Featured opportunity placement"
              description="Sponsored opportunity placement for targeted student matching."
              amount={50000}
              metadata={{ placement: "student-platform-opportunity-engine" }}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              <span>Pay NGN 50,000 to feature</span>
              <ArrowRight className="h-4 w-4" />
            </PaymentButton>
          </div>
        </section>
      </div>
    </section>
  );
}
