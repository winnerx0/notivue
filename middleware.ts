import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
//   const token = req.cookies.get("better-auth.session_token")?.value;

  console.log("Checking route:", req.nextUrl.pathname);
//   console.log("Token:", token);

//   if (!token) {
//     return NextResponse.redirect(new URL("/login", req.url));
//   }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Include the paths you want to protect
    "/((?!api|_next/static|_next/image|favicon.ico|login|register|auth|public).*)",
    // Or be more specific:
    // '/dashboard/:path*',
    // '/profile/:path*',
    // '/settings/:path*',
  ],
};
