"use client";

import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { BrandLinkedin } from "@/components/brand-icons";
import { useInView } from "@/hooks/useInView";

const greekLetterMap: Record<string, string> = {
  Alpha: "α",
  Beta: "β",
  Gamma: "γ",
  Delta: "δ",
  Epsilon: "ε",
  Zeta: "ζ",
  Eta: "η",
  Theta: "θ",
  Iota: "ι",
  Kappa: "κ",
};

function formatGreekLabel(text: string) {
  return Object.entries(greekLetterMap).reduce(
    (result, [name, letter]) => result.replace(new RegExp(`\\b${name}\\b`, "g"), letter),
    text
  );
}

function getGreekLetter(text: string) {
  return greekLetterMap[text] ?? text;
}

type Member = {
  name: string;
  image: string;
  imagePosition?: string;
  imageScale?: number;
  linkedin?: string;
  subtitle?: string;
  secondarySubtitle?: string;
  badge?: string;
  tag?: string;
  tagClassName?: string;
  subtitleClassName?: string;
};

type MemberGridProps = {
  members: Member[];
};

const STAGGER_MS = 42;
const STAGGER_CAP = 28;

function MemberLink({ href, children }: { href?: string; children: ReactNode }) {
  const className = "group mx-auto flex w-full max-w-[240px] flex-col";
  return href ? (
    <Link href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

export default function MemberGrid({ members }: MemberGridProps) {
  const { ref, inView } = useInView(0.12);

  return (
    <div
      ref={ref}
      className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
    >
      {members.map((member, i) => (
        <div
          key={`${member.name}-${member.subtitle ?? ""}`}
          className={`reveal min-w-0 ${inView ? "visible" : ""}`}
          style={{
            transitionDelay: inView ? `${Math.min(i, STAGGER_CAP) * STAGGER_MS}ms` : undefined,
          }}
        >
          <MemberLink
            href={member.linkedin}
          >
            <div className="member-card-hover overflow-hidden rounded-[1.6rem] border border-white/80 bg-[linear-gradient(180deg,#ffffff_0%,#f8fbfe_100%)] shadow-[0_16px_40px_rgba(15,23,42,0.08)] ring-1 ring-slate-200/70">
              <div className="relative mx-4 mt-4 aspect-[4/4.2] overflow-hidden rounded-[1.25rem]">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, (max-width: 1536px) 20vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  style={{ objectPosition: member.imagePosition ?? "center top", scale: member.imageScale }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/82 to-navy/28 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="absolute inset-x-3 bottom-3 flex translate-y-3 items-center justify-between rounded-xl border border-white/10 bg-navy/78 px-3 py-2.5 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {member.linkedin && <span className="flex items-center text-white/80">
                    <BrandLinkedin className="h-3.5 w-3.5" />
                  </span>}
                  {member.tag && (
                    <span
                      className="text-[1.65rem] font-medium leading-none tracking-tight text-white/95"
                      style={{ fontFamily: '"Georgia", "Times New Roman", serif' }}
                    >
                      {getGreekLetter(member.tag)}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 px-5 pb-5 pt-4">
                <p className="text-base font-bold leading-snug tracking-tight text-navy transition-colors duration-200 group-hover:text-blue">
                  {member.name}
                </p>
                {member.subtitle && (
                  <p className={`text-sm leading-6 text-slate-600 ${member.subtitleClassName ?? ""}`}>
                    {formatGreekLabel(member.subtitle)}
                  </p>
                )}
                {member.secondarySubtitle && (
                  <p className="text-sm leading-6 text-slate-600">
                    {formatGreekLabel(member.secondarySubtitle)}
                  </p>
                )}
              </div>
            </div>
          </MemberLink>
        </div>
      ))}
    </div>
  );
}
