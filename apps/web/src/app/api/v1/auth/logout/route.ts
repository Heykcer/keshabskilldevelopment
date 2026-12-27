import { NextResponse } from "next/server";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set("ksdf_access_token", "", { path: "/", maxAge: 0 });
  res.cookies.set("ksdf_refresh_token", "", { path: "/", maxAge: 0 });
  return res;
}
