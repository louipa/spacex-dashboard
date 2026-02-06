"use client";
import { useStarlinks } from "@/api/starlink/use-starlinks";
import { BrushStroke } from "@/components/BrushPainter";
import { BrushToolbar, Tool } from "@/components/BrushToolbar";
import { ConnectedUsers } from "@/components/ConnectedUsers";
import { Earth, ViewState } from "@/components/Earth";
import { ErrorMessage } from "@/components/ErrorMessage";
import { Loading } from "@/components/Loading";
import { useTrystero } from "@/hooks/use-trystero";
import { Canvas } from "@react-three/fiber";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";

// Générer une couleur unique basée sur le peerId
function generateUserColor(peerId: string): string {
  const colors = [
    "#00ff00", // Vert CRT
    "#00ffff", // Cyan
    "#ff00ff", // Magenta
    "#ffff00", // Jaune
    "#ff0080", // Rose
    "#0080ff", // Bleu
    "#ff8000", // Orange
  ];
  let hash = 0;
  for (let i = 0; i < peerId.length; i++) {
    hash = peerId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export default function Map() {
  const { data: starlinks, isLoading, isError } = useStarlinks();
  const { peers, room } = useTrystero();

  const [followedPeerId, setFollowedPeerId] = useState<string | null>(null);
  const [remoteView, setRemoteView] = useState<ViewState | null>(null);
  const [currentTool, setCurrentTool] = useState<Tool>("hand");
  const [brushStrokes, setBrushStrokes] = useState<BrushStroke[]>([]);
  const [nickname, setNickname] = useState<string>("");
  const [isNicknameSubmitted, setIsNicknameSubmitted] = useState(false);
  const [peerNicknames, setPeerNicknames] = useState<Record<string, string>>(
    {},
  );
  const [localPeerId] = useState(
    () => `user-${Math.random().toString(36).substr(2, 9)}`,
  );
  const defaultColor = useMemo(
    () => generateUserColor(localPeerId),
    [localPeerId],
  );
  const [selectedColor, setSelectedColor] = useState<string>(defaultColor);
  const userColor = selectedColor;

  type NicknamePayload = { nickname: string; requestSync?: boolean };

  const sendViewRef = useRef<
    ((view: ViewState, peerId?: string) => void) | null
  >(null);
  const sendBrushRef = useRef<
    ((stroke: BrushStroke, peerId?: string) => void) | null
  >(null);
  const sendNicknameRef = useRef<
    ((payload: NicknamePayload, peerId?: string) => void) | null
  >(null);

  useEffect(() => {
    const currentRoom = room.current;
    if (!currentRoom) return;

    const [sendView, onView] = currentRoom.makeAction<ViewState>("view");
    sendViewRef.current = sendView;

    const [sendBrush, onBrush] = currentRoom.makeAction<BrushStroke>("brush");
    sendBrushRef.current = sendBrush;

    const [sendNickname, onNickname] =
      currentRoom.makeAction<NicknamePayload>("nickname");
    sendNicknameRef.current = sendNickname;

    onView((view: ViewState, fromPeerId: string) => {
      if (fromPeerId === followedPeerId) {
        setRemoteView(view);
      }
    });

    onBrush((stroke: BrushStroke) => {
      // Ajouter le stroke distant (éviter les doublons)
      setBrushStrokes((prev) => {
        if (prev.some((s) => s.id === stroke.id)) return prev;
        return [...prev, stroke];
      });
    });

    onNickname((payload: NicknamePayload, fromPeerId: string) => {
      setPeerNicknames((prev) => ({
        ...prev,
        [fromPeerId]: payload.nickname,
      }));

      // Si un nouveau joueur nous demande une sync et que nous avons déjà un pseudo,
      // on lui renvoie le nôtre (réponse ciblée).
      if (
        payload.requestSync &&
        isNicknameSubmitted &&
        nickname.trim() !== ""
      ) {
        sendNicknameRef.current?.(
          { nickname: nickname.trim(), requestSync: false },
          fromPeerId,
        );
      }
    });

    return () => {
      sendViewRef.current = null;
      sendBrushRef.current = null;
      sendNicknameRef.current = null;
    };
  }, [room, followedPeerId, isNicknameSubmitted, nickname]);

  const handleViewChange = (view: ViewState) => {
    sendViewRef.current?.(view);
  };

  const handleFollowUser = (peerId: string) => {
    setFollowedPeerId((current) => (current === peerId ? null : peerId));
  };

  const handleStopFollowing = () => {
    setFollowedPeerId(null);
    setRemoteView(null);
  };

  const handleShareView = (peerId: string) => {
    console.log("Partager la vue avec:", peerId);
  };

  const handleSendMessage = (peerId: string) => {
    console.log("Envoyer un message à:", peerId);
  };

  const handleBrushStroke = (stroke: BrushStroke) => {
    // Envoyer le stroke aux autres
    sendBrushRef.current?.(stroke);
    // Ajouter localement aussi
    setBrushStrokes((prev) => [...prev, stroke]);
  };

  const handleClearBrush = () => {
    setBrushStrokes([]);
  };

  const handleNicknameSubmit = () => {
    const trimmed = nickname.trim();
    if (trimmed === "") return;
    // Propage notre pseudo aux autres et demande une sync des pseudos existants
    sendNicknameRef.current?.({ nickname: trimmed, requestSync: true });
    setIsNicknameSubmitted(true);
  };

  return (
    <>
      <div className="h-screen w-screen bg-black">
        {isLoading ? (
          <Loading />
        ) : isError ? (
          <ErrorMessage />
        ) : (
          <>
            <Link
              href="/"
              className="text-green-400 hover:text-green-300 hover:underline transition-colors absolute top-4 left-4 z-10"
            >
              &larr; Retour au tableau de bord
            </Link>
            {followedPeerId && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 rounded border border-green-500 bg-black/90 px-4 py-2 text-sm text-green-300 shadow-lg">
                <span className="text-green-400">
                  👁️ Suivi de{" "}
                  <span className="font-semibold">
                    {peerNicknames[followedPeerId] ?? followedPeerId}
                  </span>
                </span>
                <button
                  onClick={handleStopFollowing}
                  className="rounded border border-green-500 bg-green-500/20 px-3 py-1 text-xs text-green-300 transition-colors hover:bg-green-500/30 hover:text-green-200"
                >
                  Ne plus suivre
                </button>
              </div>
            )}
            <ConnectedUsers
              peers={peers ?? []}
              currentFollowedPeerId={followedPeerId}
              nickname={nickname}
              isNicknameSubmitted={isNicknameSubmitted}
              onNicknameChange={setNickname}
              onNicknameSubmit={handleNicknameSubmit}
              peerNicknames={peerNicknames}
              onFollowUser={handleFollowUser}
              onShareView={handleShareView}
              onSendMessage={handleSendMessage}
            />
            <BrushToolbar
              currentTool={currentTool}
              onToolChange={setCurrentTool}
              userColor={userColor}
              onColorChange={setSelectedColor}
              onClear={handleClearBrush}
            />
            <Canvas
              camera={{ zoom: 1, position: [12000, 0, 5000], far: 20000 }}
              frameloop="always"
            >
              <Suspense fallback={null}>
                <Earth
                  starlinks={starlinks ?? []}
                  isFollowing={followedPeerId !== null}
                  followedView={remoteView}
                  onViewChange={handleViewChange}
                  brushEnabled={currentTool === "brush"}
                  brushStrokes={brushStrokes}
                  onBrushStroke={handleBrushStroke}
                  peerId={localPeerId}
                  userColor={userColor}
                />
              </Suspense>
            </Canvas>
          </>
        )}
      </div>
    </>
  );
}
