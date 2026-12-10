import type { Ref } from "react";

const palettes = {
  violet: ["#7c37db", "#bc48c3", "#f6a54a", "#ba3a7c", "#6351e8", "#1c86a3", "#5f43ce", "#af3b80", "#ec883b", "#3273c4"],
  mint: ["#167e83", "#387ae2", "#a244cb", "#eb9860", "#07866d", "#406bdf", "#b33f8c", "#258ac6", "#a75bd3", "#1d936e"],
};

export function RouletteWheel({ numbers, side, selected, disc }: {
  numbers: number[]; side: keyof typeof palettes; selected: number | null; disc: Ref<HTMLDivElement>;
}) {
  const gradient = palettes[side].map((color, index) => `${color} ${index * 36}deg ${(index + 1) * 36}deg`).join(", ");
  return <div className={`roulette-wheel roulette-wheel-${side}`} role="img"
    aria-label={`Roleta ${side === "violet" ? "roxa" : "verde"}: ${selected === null ? numbers.join(", ") : `número ${selected}`}`}>
    <div className="roulette-pointer" aria-hidden="true"/>
    <div className="roulette-wheel-disc" ref={disc} style={{ backgroundImage: `conic-gradient(from -18deg, ${gradient})` }} aria-hidden="true">
      {numbers.map((number, index) => {
        const angle = index * Math.PI / 5;
        return <span key={number} className="roulette-wheel-number" style={{
          left: `${(50 + Math.sin(angle) * 33).toFixed(3)}%`, top: `${(50 - Math.cos(angle) * 33).toFixed(3)}%`,
        }}><b>{number}</b></span>;
      })}
    </div>
    <span className="roulette-wheel-hub" aria-hidden="true">✦</span>
  </div>;
}
