import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashSessionToken, SESSION_COOKIE_NAME } from "@/lib/security";

export async function GET(request: NextRequest) {
  const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return NextResponse.json(
      { code: "UNAUTHENTICATED", message: "Not signed in." },
      { status: 401 },
    );
  }

  try {
    const session = await prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(rawToken) },
      include: {
        user: {
          include: { company: { select: { name: true } } },
        },
      },
    });

    if (!session || session.expiresAt <= new Date() || !session.user.active) {
      const res = NextResponse.json(
        { code: "SESSION_INVALID", message: "Session expired." },
        { status: 401 },
      );
      res.cookies.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });
      return res;
    }

    return NextResponse.json({
      user: {
        id: session.user.id,
        username: session.user.email,
        name: session.user.name,
        role: session.user.role,
        companyName: session.user.company.name,
      },
    });
  } catch (error) {
    console.error("me_error", error);
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to verify session." },
      { status: 500 },
    );
  }
}
