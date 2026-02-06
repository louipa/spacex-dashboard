"use client";
import { useState } from "react";

export type Tool = "hand" | "brush";

interface BrushToolbarProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
  userColor: string;
  onColorChange?: (color: string) => void;
  onClear?: () => void;
}

const BRUSH_COLORS = [
  "#00ff00", // Vert CRT
  "#00ffff", // Cyan
  "#ff00ff", // Magenta
  "#ffff00", // Jaune
  "#ff0080", // Rose
  "#0080ff", // Bleu
  "#ff8000", // Orange
];

export function BrushToolbar({
  currentTool,
  onToolChange,
  userColor,
  onColorChange,
  onClear,
}: BrushToolbarProps) {
  const [showColors, setShowColors] = useState(false);

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 rounded border border-green-500 bg-black/90 px-4 py-2 text-sm text-green-300 shadow-lg">
      <div className="flex gap-1">
        <button
          onClick={() => onToolChange("hand")}
          className={`rounded border px-3 py-1 text-xs transition-colors ${
            currentTool === "hand"
              ? "border-green-500 bg-green-500/30 text-green-200"
              : "border-green-500/50 bg-black/50 text-green-400 hover:bg-green-500/20"
          }`}
        >
          ✋ Main
        </button>
        <button
          onClick={() => onToolChange("brush")}
          className={`rounded border px-3 py-1 text-xs transition-colors ${
            currentTool === "brush"
              ? "border-green-500 bg-green-500/30 text-green-200"
              : "border-green-500/50 bg-black/50 text-green-400 hover:bg-green-500/20"
          }`}
        >
          🖌️ Pinceau
        </button>
      </div>

      {currentTool === "brush" && (
        <>
          <div className="h-6 w-px bg-green-500/50" />
          <div className="relative">
            <button
              onClick={() => setShowColors(!showColors)}
              className="flex items-center gap-2 rounded border border-green-500/50 bg-black/50 px-2 py-1 text-xs text-green-400 hover:bg-green-500/20"
            >
              <div
                className="h-4 w-4 rounded border border-green-500"
                style={{ backgroundColor: userColor }}
              />
              Couleur
            </button>
            {showColors && (
              <div className="absolute bottom-full left-0 mb-2 flex gap-2 rounded border border-green-500 bg-black/95 p-2">
                {BRUSH_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => {
                      onColorChange?.(color);
                      setShowColors(false);
                    }}
                    className={`h-6 w-6 rounded border ${
                      userColor === color
                        ? "border-green-400 ring-2 ring-green-400"
                        : "border-green-500/50"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {onClear && (
        <>
          <div className="h-6 w-px bg-green-500/50" />
          <button
            onClick={onClear}
            className="rounded border border-red-500/50 bg-red-500/20 px-3 py-1 text-xs text-red-400 transition-colors hover:bg-red-500/30"
          >
            🗑️ Effacer
          </button>
        </>
      )}
    </div>
  );
}
