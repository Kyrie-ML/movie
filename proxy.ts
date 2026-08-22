import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

const protectedPrefixes = ["/admin", "/api/profiles", "/api/account", "/api/watchlist", "/api/history", "/api/playback", "/api/billing", "/api/admin"];
function isProtectedRoute(request: NextRequest) { return protectedPrefixes.some((prefix) => request.nextUrl.pathname === prefix || request.nextUrl.pathname.startsWith(`${prefix}/`)); }
const clerkConfigured=Boolean(process.env.CLERK_SECRET_KEY&&process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const withClerk=clerkMiddleware(async(auth,request)=>{
  if(isProtectedRoute(request))await auth.protect();
  return NextResponse.next();
},{frontendApiProxy:{enabled:true}});

export function proxy(request:NextRequest,event:NextFetchEvent){
  if(clerkConfigured)return withClerk(request,event);
  if(process.env.NODE_ENV==="production"&&isProtectedRoute(request))return NextResponse.redirect(new URL("/login?reason=auth-not-configured",request.url));
  return NextResponse.next();
}

export const config={matcher:["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx|zip|webmanifest)).*)","/(api|trpc)(.*)"]};
