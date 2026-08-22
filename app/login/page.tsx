import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { LockKeyhole } from "lucide-react";
import { Logo } from "@/components/logo";

export default function LoginPage(){const configured=Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);return <main className="login-page"><Link href="/"><Logo/></Link><section>{configured?<SignIn routing="hash"/>:<><span className="login-icon"><LockKeyhole/></span><small>SECURE ACCESS</small><h1>Welcome back.</h1><p>Clerk authentication is installed and fails closed. Add the Clerk environment variables to enable email, social, magic-link, and session-backed sign-in.</p><button className="button button-muted" disabled>Authentication credentials required</button><Link href="/">Return to SkyBox</Link></>}</section></main>}
