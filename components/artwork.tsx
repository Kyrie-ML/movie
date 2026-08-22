import Image from "next/image";

export function Artwork({ visual, title, hero = false }: { visual: string; title: string; hero?: boolean }) {
  if (visual === "horizon") {
    return <Image className="artwork-image" src="/images/last-horizon-hero.png" alt={title} fill sizes={hero ? "100vw" : "(max-width: 700px) 55vw, 18vw"} priority={hero} />;
  }
  return (
    <div className={`generated-art art-${visual}`} role="img" aria-label={`${title} original key art`}>
      <span className="art-sun" /><span className="art-line art-line-one" /><span className="art-line art-line-two" />
      <span className="art-figure" /><span className="art-grain" />
    </div>
  );
}
