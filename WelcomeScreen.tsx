import Image from "next/image";

interface Props {
  onStart: () => void;
}

export default function WelcomeScreen({ onStart }: Props) {
  return (
    <div className="min-h-screen bg-[#f5f0eb] flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl flex flex-col items-center gap-8">

        {/* Hero image */}
        <div className="w-full rounded-2xl overflow-hidden shadow-sm">
          <Image
            src="/wl-hero.png"
            alt="Your team moving toward goals"
            width={1400}
            height={550}
            className="w-full h-auto"
            priority
          />
        </div>

        {/* Copy */}
        <div className="flex flex-col gap-5 text-center max-w-xl">
          <h1
            className="text-3xl font-semibold text-[#1a1208] leading-snug"
            style={{ fontFamily: "'Georgia', serif" }}
          >
            When a team isn't working, most leaders jump straight to blaming the people.
          </h1>
          <p
            className="text-[17px] text-[#4a3a2a] leading-relaxed"
            style={{ fontFamily: "'Georgia', serif" }}
          >
            The Waterline Model is a diagnostic tool for getting to the real problem — before you do something you can't undo.
          </p>
          <p
            className="text-[17px] text-[#4a3a2a] leading-relaxed"
            style={{ fontFamily: "'Georgia', serif" }}
          >
            It gives you four places to look, in order. Structure first, always. Then dynamics. Then interpersonal. Then — and only then — the individual.
          </p>
        </div>

        {/* CTA */}
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={onStart}
            className="px-10 py-4 bg-[#1a1208] text-white text-[16px] rounded-2xl hover:bg-[#2d2010] transition-colors"
            style={{ fontFamily: "system-ui, sans-serif" }}
          >
            Let's Dive In
          </button>
          <p
            className="text-xs text-[#b0a090]"
            style={{ fontFamily: "system-ui, sans-serif" }}
          >
            Describe what's going wrong. The model will do the rest.
          </p>
        </div>

      </div>
    </div>
  );
}
