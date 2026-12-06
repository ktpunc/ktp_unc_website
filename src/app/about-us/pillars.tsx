"use client";

import { useInView } from "@/hooks/useInView";
import {
  BriefcaseBusiness,
  GraduationCap,
  Martini,
  LaptopMinimal,
  BookOpenText,
} from "lucide-react";

const pillars = [
  {
    icon: BriefcaseBusiness,
    title: "Professional Development",
    desc: "Through interview training, resume help, one-on-one mentorship, and private company recruiting, KTP helps members feel ready for whatever direction they want to take in tech.",
  },
  {
    icon: GraduationCap,
    title: "Alumni Connections",
    desc: "Our alumni are all over the world working on cutting-edge technology at places like Microsoft, Amazon, Apple, Google, and Meta, along with startups, consulting firms, and more.",
  },
  {
    icon: Martini,
    title: "Social Growth",
    desc: "The people you meet in Kappa Theta Pi can easily become some of your closest friends. We host socials throughout the semester, from formals and tailgates to retreat, where people actually get to know each other.",
  },
  {
    icon: LaptopMinimal,
    title: "Technical Advancement",
    desc: "Kappa Theta Pi gives members a lot of chances to grow their technical skills. Whether it's through a project team or a workshop, we make it easier to build things that matter.",
  },
  {
    icon: BookOpenText,
    title: "Academic Support",
    desc: "KTP brothers look out for each other academically too. Members have a strong support system full of smart, helpful people who are down to help with classes and everything else piling up during the semester.",
  },
];

export default function Pillars() {
  const { ref, inView } = useInView();

  return (
    <section className="border-t border-slate-200 bg-white py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-14 max-w-3xl">
          <span className="eyebrow">Our Pillars</span>
          <h2 className="text-3xl font-black text-navy md:text-4xl">
            What we stand for.
          </h2>
          <div className="section-divider" />
          <p className="max-w-2xl text-lg leading-relaxed text-slate-600">
            Kappa Theta Pi gives brothers real support during their time at UNC, centered around five core pillars.
          </p>
        </div>

        <div ref={ref} className="grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-6">
          {pillars.map(({ icon: Icon, title, desc }, i) => (
            <article
              key={title}
              className={`border-t-2 border-navy pt-5 ${i < 3 ? "xl:col-span-2" : "xl:col-span-3"} reveal reveal-delay-${(i % 4) + 1} ${inView ? "visible" : ""}`}
            >
              <Icon className="mb-4 h-6 w-6 text-navy" aria-hidden />
              <h3 className="text-xl font-bold leading-tight text-navy">
                {title}
              </h3>
              <p className="mt-3 text-[0.95rem] leading-7 text-slate-600">
                {desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
