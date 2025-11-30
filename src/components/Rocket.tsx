import Image from "next/image";
import RocketImage from "@/assets/rocket.jpg";

export function Rocket() {
  return (
    <div className="w-full h-full">
      <Image
        src={RocketImage}
        alt="Rocket"
        className="w-full h-full object-cover invert"
      />
    </div>
  );
}
