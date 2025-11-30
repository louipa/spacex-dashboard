"use client";
import { useOneStarlink } from "@/api/starlink/use-one-starlink";

export default function StarlinkDetail({ params }: { params: { id: string } }) {
  const { data: starlink } = useOneStarlink();
  return <div>StarlinkPage {starlink?.spaceTrack.OBJECT_NAME}</div>;
}
