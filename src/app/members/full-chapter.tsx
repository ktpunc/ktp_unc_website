import Image from "next/image";

const compositeUrl = "/composites/ktp-spring-2027.png";

export default function FullChapter() {
  return (
    <section aria-labelledby="full-chapter-heading">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="full-chapter-heading" className="text-2xl font-bold text-navy">
            Our Full Chapter
          </h2>
          <p className="mt-1 text-base text-slate-600">Eta Chapter · Spring 2027</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={compositeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
          >
            View full size <span className="sr-only">(opens in a new tab)</span>
          </a>
          <a
            href={compositeUrl}
            download="KTP-Eta-Chapter-Spring-2027.png"
            className="rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
          >
            Download composite
          </a>
        </div>
      </div>
      <a
        href={compositeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block overflow-hidden rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
        aria-label="Open the full chapter composite at full resolution in a new tab"
      >
        <Image
          src={compositeUrl}
          alt="Kappa Theta Pi Eta Chapter Spring 2027 composite featuring all 82 active members, with the executive board above members ordered by pledge class."
          width={3600}
          height={3300}
          unoptimized
          className="h-auto w-full"
        />
      </a>
    </section>
  );
}
