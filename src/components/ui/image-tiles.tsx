import Image from "next/image";
import type { CSSProperties } from "react";

interface ImageRevealProps {
  leftImage: string;
  middleImage: string;
  rightImage: string;
}

// Rest pose (x, y, rotate) and hover pose; animated with CSS in globals.css (.fan-tile)
const tiles = [
  { key: "left", rest: [-150, 10, -8], hover: [-160, 0, 1], zIndex: 10, origin: "origin-bottom-right", radius: "rounded-xl", delay: 200 },
  { key: "middle", rest: [0, 0, 6], hover: [0, -10, 0], zIndex: 20, origin: "origin-bottom-left", radius: "rounded-2xl", delay: 400 },
  { key: "right", rest: [200, 20, -6], hover: [200, 10, 3], zIndex: 30, origin: "origin-bottom-right", radius: "rounded-2xl", delay: 600 },
] as const;

export function fanTileStyle(
  rest: readonly number[],
  hover: readonly number[],
  zIndex: number,
  delay: number
): CSSProperties {
  return {
    zIndex,
    animationDelay: `${delay}ms`,
    "--x": `${rest[0]}px`,
    "--y": `${rest[1]}px`,
    "--r": `${rest[2]}deg`,
    "--hx": `${hover[0]}px`,
    "--hy": `${hover[1]}px`,
    "--hr": `${hover[2]}deg`,
  } as CSSProperties;
}

export default function ImageReveal({
  leftImage,
  middleImage,
  rightImage,
}: ImageRevealProps) {
  const images = { left: leftImage, middle: middleImage, right: rightImage };

  return (
    <div className="relative my-12 flex h-[20rem] w-[20rem] scale-[0.82] items-center justify-center sm:h-[22rem] sm:w-[22rem] sm:scale-90 lg:h-[24rem] lg:w-[24rem] lg:scale-100">
      {tiles.map(({ key, rest, hover, zIndex, origin, radius, delay }) => (
        <div
          key={key}
          className={`fan-tile absolute h-48 w-48 ${origin} overflow-hidden rounded-xl bg-white p-2 shadow-lg`}
          style={fanTileStyle(rest, hover, zIndex, delay)}
        >
          <Image
            src={images[key]}
            alt="KTP members"
            width={192}
            height={192}
            className={`h-full w-full ${radius} object-cover`}
            sizes="(max-width: 768px) 10rem, 12rem"
          />
        </div>
      ))}
    </div>
  );
}
