import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  applyVerifiedUserHeaders,
  type VerifiedSessionUser,
} from "./forwarded-auth";
import { getSupabaseAnonKey, getSupabaseUrl } from "./keys";

type PendingCookie = {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
};

function forward(request: NextRequest, user: VerifiedSessionUser | null) {
  const headers = new Headers(request.headers);
  headers.set("x-pathname", request.nextUrl.pathname);
  applyVerifiedUserHeaders(headers, user);
  return NextResponse.next({ request: { headers } });
}

export async function updateSession(request: NextRequest) {
  let pendingCookies: PendingCookie[] = [];
  let pendingHeaders: Record<string, string> = {};

  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();

  if (!url || !key) {
    return forward(request, null);
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        pendingCookies = cookiesToSet;
        pendingHeaders = headers ?? {};
      },
    },
  });

  // Refresh the auth token. Do not put logic between createServerClient and this call.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const response = forward(request, user);
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  Object.entries(pendingHeaders).forEach(([header, value]) => {
    response.headers.set(header, value);
  });
  return response;
}
