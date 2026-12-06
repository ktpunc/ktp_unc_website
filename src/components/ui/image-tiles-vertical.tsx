import Image from "next/image";
import { fanTileStyle } from "./image-tiles";

type ImageTilesVerticalProps = {
  topLeftImage: string;
  topRightImage: string;
  bottomLeftImage: string;
  bottomRightImage: string;
};

const tileSize = "h-[14rem] w-[11rem] sm:h-[15rem] sm:w-[12rem] lg:h-[16rem] lg:w-[13rem]";

export default function ImageTilesVertical({
  topLeftImage,
  topRightImage,
  bottomLeftImage,
  bottomRightImage,
}: ImageTilesVerticalProps) {
  // Rest pose (x, y, rotate) and hover pose; animated with CSS in globals.css (.fan-tile)
  const tiles = [
    { src: topLeftImage, alt: "Top left KTP moment", rest: [-18, -10, -5], hover: [-22, -16, -2], zIndex: 30, position: "left-0 top-0", delay: 120 },
    { src: topRightImage, alt: "Top right KTP moment", rest: [18, 2, 4], hover: [22, -6, 1], zIndex: 20, position: "right-0 top-4", delay: 240 },
    { src: bottomLeftImage, alt: "Bottom left KTP moment", rest: [-10, 10, 3], hover: [-14, 2, 0], zIndex: 25, position: "left-2 bottom-[5.5rem]", delay: 360 },
    { src: bottomRightImage, alt: "Bottom right KTP moment", rest: [14, 20, -4], hover: [18, 12, -1], zIndex: 15, position: "right-1 bottom-0", delay: 480 },
  ];

  return (
    <div className="relative mx-auto my-8 h-[34rem] w-[22rem] sm:h-[38rem] sm:w-[25rem] lg:my-0 lg:h-[40rem] lg:w-[27rem]">
      {tiles.map(({ src, alt, rest, hover, zIndex, position, delay }) => (
        <div
          key={alt}
          className={`fan-tile absolute overflow-hidden rounded-[1.6rem] bg-white p-2 shadow-[0_18px_40px_rgba(15,23,42,0.14)] ${position} ${tileSize}`}
          style={fanTileStyle(rest, hover, zIndex, delay)}
        >
          <div className="relative h-full w-full overflow-hidden rounded-[1.1rem]">
            <Image
              src={src}
              alt={alt}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 44vw, (max-width: 1024px) 12rem, 13rem"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
