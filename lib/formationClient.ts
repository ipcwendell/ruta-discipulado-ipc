import { createClientSupabase } from "@/lib/supabase";

export class AccessError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function formationApi<T>(path: "progreso" | "videos" | "reproducir" | "ruta" | "participantes" | "seguimiento", body?: object, expectedUser?: string): Promise<T> {
  const { data: { session } } = await createClientSupabase().auth.getSession();
  if (expectedUser && session?.user.id !== expectedUser) throw new AccessError(401, "La sesión cambió. Vuelve a entrar.");
  const response = await fetch(`/api/formacion/${path}`, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    keepalive: path === "progreso" && !!body,
    headers: {
      ...(session && { Authorization: `Bearer ${session.access_token}` }),
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new AccessError(response.status, result.error);
  return result;
}

export async function isAdmin() {
  const supabase = createClientSupabase();
  const { data, error } = await supabase.rpc("is_formation_admin");
  if (error) throw error;
  return data === true;
}
