interface SteamOverlayProps {
  intensity?: 'hero' | 'subtle';
}

export function SteamOverlay({ intensity = 'hero' }: SteamOverlayProps) {
  const isHero = intensity === 'hero';
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div
        className="steam-plume-a absolute -bottom-16 left-[8%] h-[420px] w-[420px] rounded-full blur-3xl"
        style={{
          background: isHero
            ? 'radial-gradient(circle, rgba(242,236,225,0.26) 0%, rgba(217,165,32,0.10) 45%, rgba(18,16,12,0) 72%)'
            : 'radial-gradient(circle, rgba(242,236,225,0.16) 0%, rgba(217,165,32,0.06) 45%, rgba(18,16,12,0) 72%)',
          animationDelay: '0s',
        }}
      />
      <div
        className="steam-plume-b absolute -bottom-24 left-[36%] h-[480px] w-[480px] rounded-full blur-3xl"
        style={{
          background: isHero
            ? 'radial-gradient(circle, rgba(242,236,225,0.22) 0%, rgba(217,165,32,0.08) 42%, rgba(18,16,12,0) 70%)'
            : 'radial-gradient(circle, rgba(242,236,225,0.12) 0%, rgba(217,165,32,0.05) 45%, rgba(18,16,12,0) 70%)',
          animationDelay: '-4s',
        }}
      />
      <div
        className="steam-plume-c absolute -bottom-12 right-[6%] h-[380px] w-[460px] rounded-full blur-3xl"
        style={{
          background: isHero
            ? 'radial-gradient(circle, rgba(242,236,225,0.24) 0%, rgba(217,165,32,0.09) 48%, rgba(18,16,12,0) 72%)'
            : 'radial-gradient(circle, rgba(242,236,225,0.14) 0%, rgba(217,165,32,0.04) 48%, rgba(18,16,12,0) 72%)',
          animationDelay: '-7s',
        }}
      />
      {isHero && (
        <div
          className="steam-plume-a absolute bottom-[12%] right-[24%] h-[320px] w-[320px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(242,236,225,0.18) 0%, rgba(217,165,32,0.06) 50%, rgba(18,16,12,0) 72%)',
            animationDelay: '-2.5s',
          }}
        />
      )}
    </div>
  );
}
