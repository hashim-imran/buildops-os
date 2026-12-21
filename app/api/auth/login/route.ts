import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  checkLoginRateLimit,
  generateSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_DAYS,
  verifyPassword,
} from "@/lib/security";

const LoginBodySchema = z
  .object({
    username: z.string().trim().email().max(254),
    password: z.string().min(1).max(256),
  })
  .strict();

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local";

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json(
      { code: "VALIDATION_FAILED", message: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = LoginBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "VALIDATION_FAILED", message: "Enter a valid email and password." },
      { status: 400 },
    );
  }

  const email = parsed.data.username.toLowerCase();
  const limit = checkLoginRateLimit(`${ip}:${email}`);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        code: "RATE_LIMITED",
        message: "Too many sign-in attempts. Please wait a moment and try again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { company: { select: { name: true } } },
    });

    if (
      !user ||
      !user.active ||
      user.role !== "ADMIN" ||
      !verifyPassword(parsed.data.password, user.passwordHash)
    ) {
      return NextResponse.json(
        { code: "INVALID_CREDENTIALS", message: "Invalid username or password." },
        { status: 401 },
      );
    }

    const { raw, hash } = generateSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        tokenHash: hash,
        userId: user.id,
        expiresAt,
      },
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        username: user.email,
        name: user.name,
        role: user.role,
        companyName: user.company.name,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, raw, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    console.error("login_error", error);
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to complete sign-in right now." },
      { status: 500 },
    );
  }
}
