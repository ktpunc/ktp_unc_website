import Image from "next/image";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
};

export function PageHero({ eyebrow, title, description, image }: PageHeroProps) {
  return (
    <section className="relative flex min-h-[26rem] items-end overflow-hidden bg-navy md:min-h-[30rem]">
      <Image
        src={image}
        alt=""
        fill
        priority
        sizes="100vw"
        quality={90}
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/45 to-slate-950/20" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-12 pt-32 md:pb-16">
        <p className="mb-3 text-sm font-semibold text-white/75">{eyebrow}</p>
        <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight text-white md:text-6xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-white/85">
          {description}
        </p>
      </div>
    </section>
  );
}

export default PageHero;
