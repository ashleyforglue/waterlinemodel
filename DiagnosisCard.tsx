type Layer = "structure" | "dynamics" | "interpersonal" | "individual";

interface Diagnosis {
  layer: Layer;
  confidence: "likely" | "clear";
  action: string;
}

interface Props {
  diagnosis: Diagnosis;
  inline?: boolean;
}

const LAYER_META: Record<Layer, { label: string; description: string; color: string }> = {
  structure: {
    label: "Structure",
    description: "People don't have the clarity they need to do their jobs.",
    color: "#c8e6f0",
  },
  dynamics: {
    label: "Dynamics",
    description: "The system is teaching people to behave in ways you don't want.",
    color: "#a8d4e8",
  },
  interpersonal: {
    label: "Interpersonal",
    description: "A relationship issue is creating drag on the team.",
    color: "#7ab8d8",
  },
  individual: {
    label: "Individual",
    description: "One person isn't meeting the bar the role requires.",
    color: "#4a9abf",
  },
};

export default function DiagnosisCard({ diagnosis, inline = false }: Props) {
  const meta = LAYER_META[diagnosis.layer];

  if (inline) {
    return (
      <div
        className="rounded-xl p-4 border border-[#c0d8e8]"
        style={{ backgroundColor: meta.color + "40" }}
      >
        <div className="text-xs font-semibold uppercase tracking-wide text-[#1a4a5a] mb-1" style={{ fontFamily: "system-ui, sans-serif" }}>
          Diagnosis: {meta.label} layer
        </div>
        <div className="text-sm text-[#1a1208] leading-relaxed border-t border-[#c0d8e840] pt-2 mt-1" style={{ fontFamily: "system-ui, sans-serif" }}>
          <span className="font-medium">This week: </span>{diagnosis.action}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-[#c0d8e8]">
      <div className="px-5 py-4" style={{ backgroundColor: meta.color }}>
        <div className="text-xs font-semibold uppercase tracking-widest text-[#0a2a3f] mb-1" style={{ fontFamily: "system-ui, sans-serif" }}>
          {diagnosis.confidence === "clear" ? "Root cause" : "Most likely cause"}
        </div>
        <div className="text-xl font-semibold text-[#0a2a3f]" style={{ fontFamily: "'Georgia', serif" }}>
          {meta.label}
        </div>
        <div className="text-sm text-[#1a4a5a] mt-1 leading-snug" style={{ fontFamily: "'Georgia', serif" }}>
          {meta.description}
        </div>
      </div>
      <div className="bg-white px-5 py-4">
        <div className="text-xs font-semibold uppercase tracking-widest text-[#8a7a6a] mb-2" style={{ fontFamily: "system-ui, sans-serif" }}>
          Do this week
        </div>
        <p className="text-[15px] text-[#1a1208] leading-relaxed" style={{ fontFamily: "'Georgia', serif" }}>
          {diagnosis.action}
        </p>
      </div>
    </div>
  );
}
