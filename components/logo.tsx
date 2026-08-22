import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link className="brand" href="/" aria-label="SkyBox home">
      <span className="brand-mark" aria-hidden="true"><i /><i /></span>
      {compact ? null : <span>SKY<span className="brand-dot">.</span>BOX</span>}
    </Link>
  );
}
