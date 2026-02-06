"use client";
import { useEffect, useRef, useState } from "react";
import { joinRoom, Room } from "trystero";

interface UseTrysteroOptions {
  appId?: string;
  roomName?: string;
}

export function useTrystero(options?: UseTrysteroOptions) {
  const [peers, setPeers] = useState<string[]>([]);
  const roomRef = useRef<Room | null>(null);

  useEffect(() => {
    const config = {
      appId:
        options?.appId ?? process.env.TRYSTERO_APP_ID ?? "spacex_dashboard",
    };

    if (roomRef.current === null) {
      const roomInstance = joinRoom(config, options?.roomName ?? "room_1");
      roomRef.current = roomInstance;
      console.log("roomInstance", roomInstance);
    }

    const handleJoin = (peerId: string) => {
      console.log("handleJoin", peerId);
      setPeers((prev) => (prev.includes(peerId) ? prev : [...prev, peerId]));
    };

    const handleLeave = (peerId: string) => {
      setPeers((prev) => prev.filter((id) => id !== peerId));
    };

    roomRef.current.onPeerJoin(handleJoin);
    roomRef.current.onPeerLeave(handleLeave);

    return () => {
      roomRef.current?.leave();
      roomRef.current = null;
    };
  }, [options?.appId, options?.roomName]);

  return { peers, room: roomRef };
}
