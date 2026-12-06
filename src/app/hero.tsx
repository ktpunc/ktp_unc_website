import Link from "next/link";
import Image from "next/image";

type CardDef = {
  src: string;
  aspect: string;
  w: number;       // px width for Image + inline style
  rotate: string;  // inline deg string e.g. "12deg"
  delay: string;
  /** Preload for LCP — use sparingly (hero collage only). */
  priority?: boolean;
  // absolute position within the column container
  top: string;
  left?: string;
  right?: string;
};

const leftCards: CardDef[] = [
  {
    src: "/carasoul/photo1.jpg",
    aspect: "aspect-[3/4]",
    w: 200,
    rotate: "12deg",
    delay: "600ms",
    priority: true,
    top: "2%",
    left: "18%",
  },
  {
    src: "/carasoul/photo7.jpg",
    aspect: "aspect-[3/4]",
    w: 180,
    rotate: "-8deg",
    delay: "760ms",
    top: "38%",
    left: "4%",
  },
];

const rightCards: CardDef[] = [
  {
    src: "/carasoul/photo5.JPG",
    aspect: "aspect-[3/4]",
    w: 170,
    rotate: "-10deg",
    delay: "680ms",
    priority: true,
    top: "0%",
    right: "6%",
  },
  {
    src: "/carasoul/photo9.JPG",
    aspect: "aspect-[4/3]",
    w: 210,
    rotate: "5deg",
    delay: "840ms",
    top: "30%",
    right: "16%",
  },
  {
    src: "/carasoul/photo8.jpg",
    aspect: "aspect-[3/4]",
    w: 175,
    rotate: "-4deg",
    delay: "1000ms",
    top: "56%",
    right: "2%",
  },
];

function PhotoCard({ card }: { card: CardDef }) {
  return (
    <div
      className="hero-photo-card absolute"
      style={{
        top: card.top,
        left: card.left,
        right: card.right,
        width: card.w,
        animationDelay: card.delay,
        animationFillMode: "both",
      }}
    >
      {/* rotation wrapper — permanent tilt */}
      <div style={{ transform: `rotate(${card.rotate})` }}>
        <div className="overflow-hidden rounded-2xl shadow-[0_10px_36px_rgba(15,23,42,0.15)] ring-1 ring-black/5 transition-transform duration-500 hover:scale-[1.04]">
            <Image
              src={card.src}
              alt="KTP members"
              width={card.w * 2}
              height={card.w * 2}
              sizes="(max-width: 1024px) 0px, 220px"
              quality={85}
              priority={card.priority}
              className={`${card.aspect} w-full object-cover`}
            />
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <div className="relative overflow-hidden bg-white">
      <div className="relative flex min-h-[92vh] items-center">
        <div className="mx-auto w-full max-w-[90rem] px-6 pb-20 pt-32">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_520px_1fr]">

            {/* Left photos */}
            <div className="relative hidden lg:block" style={{ height: 520 }}>
              {leftCards.map((card) => <PhotoCard key={card.src} card={card} />)}
            </div>

            {/* Center content */}
            <div
              className="hero-panel-in mx-auto w-full max-w-[44rem] text-center"
              style={{ animationDelay: "80ms", animationFillMode: "both" }}
            >
              <p className="text-sm font-semibold text-slate-500">
                Kappa Theta Pi · Eta Chapter at UNC-Chapel Hill
              </p>

              <h1 className="mb-6 mt-4 text-[2.4rem] font-black leading-[1.02] tracking-tight text-navy xs:text-[3rem] sm:text-[4rem] md:text-[4.4rem]">
                UNC&apos;s professional tech fraternity
              </h1>

              <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-slate-600">
                We&apos;re a co-ed fraternity for students who are into technology, whatever their major. Members help each other land internships, build things, and make friends along the way.
              </p>

              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled
                  aria-disabled="true"
                  className="btn-navy opacity-70 cursor-not-allowed"
                  style={{ transform: "none", boxShadow: "none" }}
                >
                  Applications Open Soon
                </button>
                <Link href="/about-us" className="btn-outline-navy">
                  Learn More
                </Link>
              </div>
            </div>

            {/* Right photos */}
            <div className="relative hidden lg:block" style={{ height: 520 }}>
              {rightCards.map((card) => <PhotoCard key={card.src} card={card} />)}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
