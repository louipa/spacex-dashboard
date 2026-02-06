"use client";
import React from "react";

interface NicknamePanelProps {
  nickname: string;
  isSubmitted: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function NicknamePanel({
  nickname,
  isSubmitted,
  onChange,
  onSubmit,
}: NicknamePanelProps) {
  const trimmed = nickname.trim();

  if (isSubmitted && trimmed !== "") {
    return (
      <div className="mb-3 text-xs text-green-400">
        Connecté en tant que{" "}
        <span className="font-semibold text-green-200">{trimmed}</span>
      </div>
    );
  }

  return (
    <div className="mb-3">
      <label className="mb-1 block text-xs uppercase tracking-wide text-green-500">
        Votre pseudo
      </label>
      <input
        type="text"
        value={nickname}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Entrez votre pseudo…"
        className="w-full rounded border border-green-700 bg-black/60 px-2 py-1 text-xs text-green-200 outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onSubmit();
          }
        }}
      />
      <button
        type="button"
        onClick={onSubmit}
        disabled={trimmed === ""}
        className="mt-2 w-full rounded border border-green-500 bg-green-500/20 px-2 py-1 text-xs text-green-300 transition-colors hover:bg-green-500/30 disabled:cursor-not-allowed disabled:border-green-900 disabled:text-green-700 disabled:hover:bg-transparent"
      >
        {trimmed === "" ? "Entrer un pseudo pour se connecter" : "Se connecter"}
      </button>
    </div>
  );
}

