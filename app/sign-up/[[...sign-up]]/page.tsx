import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return <main className="login-page"><section>{configured ? <SignUp routing="hash" /> : <><p className="eyebrow">Authentication setup required</p><h1>Sign-up is not configured</h1><p>Add the Clerk environment variables from <code>.env.example</code>.</p><Link href="/">Return home</Link></>}</section></main>;
}
