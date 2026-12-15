import { createClient as createAdminClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MAX_FAILURES = 5;
const BASE_LOCK_MS = 30_000;
const MAX_LOCK_MS = 5 * 60_000;

type Bucket = { failures: number; lockedUntil: number };

// Map sederhana per proses dev server. Cukup buat lokal; untuk produksi
// sebaiknya pakai penyimpanan bersama (Redis/Postgres) biar lintas instance.
const buckets = new Map<string, Bucket>();

function lockMsFor(failures: number) {
  if (failures < MAX_FAILURES) return 0;
  return Math.min(
    BASE_LOCK_MS * 2 ** (failures - MAX_FAILURES),
    MAX_LOCK_MS,
  );
}

function likeEscape(value: string) {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function POST(request: Request) {
  let body: { identifier?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request nggak valid." }, { status: 400 });
  }

  const identifier = (body.identifier?.trim() ?? "").replace(/^@/, "");
  const password = body.password ?? "";
  if (!identifier || !password) {
    return NextResponse.json(
      { error: "Isi email/username dan password dulu." },
      { status: 400 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${ip}:${identifier.toLowerCase()}`;
  const now = Date.now();
  const bucket = buckets.get(key);

  if (bucket && bucket.lockedUntil > now) {
    const retryAfter = Math.ceil((bucket.lockedUntil - now) / 1000);
    return NextResponse.json(
      {
        error: `Kelamaan nyoba. Tunggu ${retryAfter} detik lagi ya.`,
        retryAfter,
      },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  function fail(message: string) {
    const current = buckets.get(key) ?? { failures: 0, lockedUntil: 0 };
    current.failures += 1;
    const lock = lockMsFor(current.failures);
    current.lockedUntil = lock > 0 ? Date.now() + lock : 0;
    buckets.set(key, current);

    const retryAfter =
      current.lockedUntil > Date.now()
        ? Math.ceil((current.lockedUntil - Date.now()) / 1000)
        : 0;
    return NextResponse.json(
      {
        error:
          retryAfter > 0
            ? `${message} Tunggu ${retryAfter} detik sebelum nyoba lagi.`
            : message,
        retryAfter,
      },
      { status: retryAfter > 0 ? 429 : 401 },
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 500 },
    );
  }

  let email = identifier;
  if (!identifier.includes("@")) {
    if (!service) {
      return NextResponse.json(
        { error: "Login pakai username belum diset di server ini." },
        { status: 500 },
      );
    }
    const admin = createAdminClient(url, service, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: profile } = await admin
      .from("profiles")
      .select("id")
      .ilike("username", likeEscape(identifier))
      .maybeSingle();
    if (!profile) {
      return fail("Username atau password salah.");
    }
    const { data } = await admin.auth.admin.getUserById(profile.id);
    email = data.user?.email ?? "";
    if (!email) {
      return fail("Username atau password salah.");
    }
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.status === 429) {
      return NextResponse.json(
        {
          error:
            "Terlalu banyak percobaan dari server. Tunggu sebentar lalu coba lagi.",
          retryAfter: 60,
        },
        { status: 429 },
      );
    }
    if (/confirm/i.test(error.message)) {
      return NextResponse.json(
        { error: "Email belum dikonfirmasi. Cek inbox dulu ya." },
        { status: 401 },
      );
    }
    return fail("Email/username atau password salah.");
  }

  buckets.delete(key);
  return NextResponse.json({ ok: true });
}
