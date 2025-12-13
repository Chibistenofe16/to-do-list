// lib/supabase/server.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const createClient = () => {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: any) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch (error) {
            // Don't silently fail — log it!
            console.error(
              `[Supabase SSR] Failed to set cookie: ${name}`,
              error
            );
            // Optional: re-throw in development
            if (process.env.NODE_ENV === "development") {
              throw error;
            }
          }
        },
        remove(name: string, options: any) {
          try {
            cookieStore.delete({ name, ...options });
          } catch (error) {
            console.error(
              `[Supabase SSR] Failed to delete cookie: ${name}`,
              error
            );
          }
        },
      },
    }
  );
};
