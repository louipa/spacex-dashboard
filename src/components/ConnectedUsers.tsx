"use client";
import { useEffect, useRef, useState } from "react";
import { NicknamePanel } from "./NicknamePanel";

interface ConnectedUsersProps {
  peers: string[];
  currentFollowedPeerId: string | null;
  nickname: string;
  isNicknameSubmitted: boolean;
  onNicknameChange: (value: string) => void;
  onNicknameSubmit: () => void;
  peerNicknames: Record<string, string>;
  onFollowUser?: (peerId: string) => void;
  onShareView?: (peerId: string) => void;
  onSendMessage?: (peerId: string) => void;
}

export function ConnectedUsers({
  peers,
  currentFollowedPeerId,
  nickname,
  isNicknameSubmitted,
  onNicknameChange,
  onNicknameSubmit,
  peerNicknames,
  onFollowUser,
  onShareView,
  onSendMessage,
}: ConnectedUsersProps) {
  const [selectedPeer, setSelectedPeer] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setSelectedPeer(null);
        setMenuPosition(null);
      }
    };

    if (selectedPeer) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [selectedPeer]);

  const handlePeerClick = (
    event: React.MouseEvent<HTMLLIElement>,
    peerId: string,
  ) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    setSelectedPeer(peerId);
    setMenuPosition({
      x: 0,
      y: rect.top,
    });
  };

  const handleMenuAction = (
    action: "follow" | "share" | "message",
    peerId: string,
  ) => {
    switch (action) {
      case "follow":
        onFollowUser?.(peerId);
        break;
      case "share":
        onShareView?.(peerId);
        break;
      case "message":
        onSendMessage?.(peerId);
        break;
    }
    setSelectedPeer(null);
    setMenuPosition(null);
  };

  return (
    <>
      <div
        ref={containerRef}
        className="absolute top-4 right-4 z-10 w-64 max-h-64 overflow-y-auto rounded border border-green-500 bg-black/80 p-3 text-sm text-green-300 shadow-lg"
      >
        <div className="mb-2 font-bold text-green-400">
          Utilisateurs connectés
        </div>
        <NicknamePanel
          nickname={nickname}
          isSubmitted={isNicknameSubmitted}
          onChange={onNicknameChange}
          onSubmit={onNicknameSubmit}
        />
        {isNicknameSubmitted && nickname.trim() !== "" && (
          <ul className="space-y-1">
            <li className="font-semibold text-green-300">{nickname.trim()}</li>
            {peers.length === 0 ? (
              <li className="text-green-700">
                En attente d&apos;autres utilisateurs…
              </li>
            ) : (
              peers.map((peerId) => {
                const displayName = peerNicknames[peerId] ?? peerId;
                return (
                  <li
                    key={peerId}
                    onClick={(e) => handlePeerClick(e, peerId)}
                    className="truncate text-xs text-green-400 cursor-pointer hover:text-green-200 hover:underline transition-colors"
                    title={displayName}
                  >
                    {displayName}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      {selectedPeer && menuPosition && (
        <div
          ref={menuRef}
          className="absolute z-20 w-48 rounded border border-green-500 bg-black/95 p-2 text-sm text-green-300 shadow-lg"
          style={{
            right: `${menuPosition.x}px`,
            top: `${menuPosition.y}px`,
          }}
        >
          <div className="mb-2 border-b border-green-500/50 pb-1 text-xs font-bold text-green-400">
            {nickname}
          </div>
          <ul className="space-y-1">
            <li>
              <button
                onClick={() => handleMenuAction("follow", selectedPeer)}
                className="w-full text-left px-2 py-1 hover:bg-green-500/20 rounded transition-colors text-xs text-green-300 hover:text-green-200"
              >
                👁️{" "}
                {selectedPeer === currentFollowedPeerId
                  ? "Ne plus suivre"
                  : "Suivre"}
              </button>
            </li>
            <li>
              <button
                onClick={() => handleMenuAction("share", selectedPeer)}
                className="w-full text-left px-2 py-1 hover:bg-green-500/20 rounded transition-colors text-xs text-green-300 hover:text-green-200"
              ></button>
            </li>
            <li>
              <button
                onClick={() => handleMenuAction("message", selectedPeer)}
                className="w-full text-left px-2 py-1 hover:bg-green-500/20 rounded transition-colors text-xs text-green-300 hover:text-green-200"
              ></button>
            </li>
          </ul>
        </div>
      )}
    </>
  );
}
