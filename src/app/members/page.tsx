"use client";
import { Navbar, Footer, PageHero } from "@/components";
import { MembersTabPanels, type MembersTabId } from "./members-tab-panels";
import { useState } from "react";

const tabs: MembersTabId[] = [
  "Full Chapter",
  "Executive Board",
  "Class of 2027",
  "Class of 2028",
  "Class of 2029",
  "Alumni",
];

export default function MembersPage() {
  const [active, setActive] = useState<MembersTabId>("Executive Board");

  return (
    <>
      <Navbar />
      <PageHero
        eyebrow="Eta Chapter"
        title="Meet the Chapter"
        description="Current members, the executive board, and alumni."
        image="/image/wilson-library.jpg"
      />

      <div className="bg-white pt-10">
        <div className="mx-auto max-w-[96rem] px-4 sm:px-6">
          <div className="mx-auto w-full max-w-fit">
            <p className="mb-3 text-center text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Browse the Chapter
            </p>
            <nav className="mx-auto w-full overflow-x-auto rounded-full bg-slate-50 p-1.5 ring-1 ring-slate-200/80 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex min-w-max items-center gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActive(tab)}
                    className={`flex-shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition-all duration-200 sm:px-4 sm:py-2.5 sm:text-sm md:px-5 ${
                      active === tab
                        ? "bg-navy text-white"
                        : "text-slate-500 hover:bg-white hover:text-navy"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </nav>
          </div>
        </div>
      </div>

      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-[96rem] px-6 py-12">
          <div>
          <MembersTabPanels active={active} />
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
