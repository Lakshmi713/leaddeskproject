
import { NextResponse } from "next/server";
import { createAdminSession } from "@/lib/admin-auth";
import { timingSafeEqual } from "crypto";

export async function POST(request) {
  try {
    const { password } = await request.json();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      return NextResponse.json(
        { error: "Admin authentication is not configured." },
        { status: 500 }
      );
    }

    const validPassword =
      typeof password === "string" &&
      Buffer.byteLength(password) === Buffer.byteLength(adminPassword) &&
      timingSafeEqual(
        Buffer.from(password),
        Buffer.from(adminPassword)
      );

    if (!validPassword) {
      return NextResponse.json(
        { error: "Incorrect admin password." },
        { status: 401 }
      );
    }

    const sessionToken = createAdminSession();

    const response = NextResponse.json({
      message: "Login successful!",
    });

    response.cookies.set("admin_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8,
    });

    return response;

  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      { error: "Unable to process login." },
      { status: 500 }
    );
  }
}
