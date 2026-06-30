import Image from "next/image";

type Layer = "structure" | "dynamics" | "interpersonal" | "individual";

interface Diagnosis {
  layer: Layer;
  confidence: "likely" | "clear";
  action: string;
}

interface Props {
  activeLayer: Layer | null;
  diagnosis: Diagnosis | null;
}

const LAYER_LABELS: Record<Layer, string> = {
  structure: "Investigating: Structure",
  dynamics: "Investigating: Dynamics",
  interpersonal: "Investigating: Interpersonal",
  individual: "Investigating: Individual",
};

function getImage(activeLayer: Layer | null, diagnosis: Diagnosis | null): string {
  if (diagnosis) return "/wl-diagnosed.png";
  if (!activeLayer) return "/wl-overview.png";
  return `/wl-${activeLayer}.png`;
}

export default function WaterlineDiagram({ activeLayer, diagnosis }: Props) {
  const src = getImage(activeLayer, diagnosis);
  const label = diagnosis
    ? `Diagnosed: ${diagnosis.layer}`
    : activeLayer
    ? LAYER_LABELS[activeLayer]
    : "The Waterline Model";

  return (
    <div className="w-full flex flex-col items-center gap-3">
      <div
        className="w-full rounded-xl overflow-hidden transition-all duration-700"
        style={{ background: "#fdf6f0" }}
      >
        <Image
          key={src}
          src={src}
          alt={label}
          width={600}
          height={450}
          className="w-full h-auto transition-opacity duration-500"
          priority
        />
      </div>
      {(activeLayer || diagnosis) && (
        <p
          className="text-xs text-center text-[#8a7a6a]"
          style={{ fontFamily: "system-ui, sans-serif" }}
        >
          {label}
        </p>
      )}
    </div>
  );
}
