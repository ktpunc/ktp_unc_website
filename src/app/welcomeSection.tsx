"use client";

import { useInView } from "@/hooks/useInView";

const stats = [
  { value: "80+", label: "active members" },
  { value: "15+", label: "majors represented" },
  { value: "500+", label: "alumni nationally" },
];

const pillars = [
  {
    title: "Professional development",
    desc: "Interview prep, resume reviews, one-on-one mentorship, and private recruiting events with companies. The goal is to get members ready for whatever tech career they want.",
  },
  {
    title: "Technical growth",
    desc: "Hackathon teams, technical workshops, and a lot of learning from each other. Members come in at every skill level.",
  },
  {
    title: "Social",
    desc: "Formal, tailgates, retreat, and plenty of smaller hangouts in between. A lot of members end up meeting their closest friends at UNC here.",
  },
];

export default function WelcomeSection() {
  const { ref: statsRef, inView: statsInView } = useInView();
  const { ref: pillarsRef, inView: pillarsInView } = useInView();

  return (
    <div className="content-below-fold">
      {/* Stats */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div
          ref={statsRef}
          className={`mx-auto grid max-w-6xl grid-cols-1 divide-y divide-slate-200 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 reveal ${statsInView ? "visible" : ""}`}
        >
          {stats.map(({ value, label }) => (
            <div key={label} className="py-10 text-center">
              <p className="text-5xl font-black tracking-tight text-navy">{value}</p>
              <p className="mt-2 text-slate-600">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pillars */}
      <section className="bg-white py-20">
        <div
          ref={pillarsRef}
          className={`mx-auto max-w-6xl px-6 reveal ${pillarsInView ? "visible" : ""}`}
        >
          <h2 className="max-w-2xl text-3xl font-black tracking-tight text-navy md:text-4xl">
            What KTP is built around
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
            The chapter is organized around three pillars. Most of what we do fits into one of them.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            {pillars.map(({ title, desc }) => (
              <div key={title} className="border-t-2 border-navy pt-5">
                <h3 className="text-xl font-bold text-navy">{title}</h3>
                <p className="mt-3 leading-7 text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
