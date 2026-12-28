import { createFileRoute } from "@tanstack/react-router";

import { contactSchema, isHoneypotFilled } from "@/lib/contact-schema";

const MAX_BODY_BYTES = 16_384;

class RequestTooLargeError extends Error {}

function respond(
  body: { ok: true } | { error: string },
  status = 200,
): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function hasSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

async function readBody(request: Request): Promise<string> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = "";

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new RequestTooLargeError();
    }
    text += decoder.decode(value, { stream: true });
  }

  return text + decoder.decode();
}

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const contentType = request.headers.get("content-type") ?? "";
        if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
          return respond({ error: "Invalid request" }, 415);
        }
        if (!hasSameOrigin(request)) {
          return respond({ error: "Invalid request" }, 403);
        }

        const contentLength = Number(
          request.headers.get("content-length") ?? 0,
        );
        if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
          return respond({ error: "Message is too large" }, 413);
        }

        let text: string;
        try {
          text = await readBody(request);
        } catch (error) {
          if (error instanceof RequestTooLargeError) {
            return respond({ error: "Message is too large" }, 413);
          }
          throw error;
        }

        let raw: unknown;
        try {
          raw = JSON.parse(text);
        } catch {
          return respond({ error: "Invalid request" }, 400);
        }

        const parsed = contactSchema.safeParse(raw);
        if (!parsed.success) {
          return respond(
            { error: "Please check the form and try again." },
            400,
          );
        }

        const input = parsed.data;
        if (isHoneypotFilled(input.website)) {
          return respond({ ok: true });
        }

        const { supabaseAdmin } =
          await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin
          .from("contact_submissions")
          .insert({
            name: input.name,
            email: input.email,
            message: input.message,
          })
          .select("id")
          .single();

        if (error || !data) {
          console.error(
            "[contact] Could not store submission",
            error?.code ?? "unknown",
          );
          return respond(
            { error: "We could not receive your message. Please try again." },
            500,
          );
        }

        return respond({ ok: true });
      },
    },
  },
});
