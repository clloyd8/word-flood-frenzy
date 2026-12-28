import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import wordFloodLogo from "@/assets/WordFloodApp.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CONTACT_EMAIL_MAX_LENGTH,
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_NAME_MAX_LENGTH,
  contactSchema,
} from "@/lib/contact-schema";

const TITLE = "Contact WordFlood";
const DESCRIPTION = "Send a message to the WordFlood team.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ContactPage,
});

type FormFields = {
  name: string;
  email: string;
  message: string;
  website: string;
};

type FieldErrors = Partial<Record<"name" | "email" | "message", string>>;
type SubmitStatus = "idle" | "submitting" | "success" | "error";

const EMPTY_FORM: FormFields = {
  name: "",
  email: "",
  message: "",
  website: "",
};

function ContactPage() {
  const [form, setForm] = useState<FormFields>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState("");

  const updateField = (field: keyof FormFields, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors({});
    if (status !== "submitting") setStatus("idle");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "name" || field === "email" || field === "message") {
          nextErrors[field] ??= issue.message;
        }
      }
      setErrors(nextErrors);
      setStatus("idle");
      return;
    }

    setErrors({});
    setSubmitError("");
    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          body &&
          typeof body === "object" &&
          "error" in body &&
          typeof body.error === "string"
            ? body.error
            : "We could not receive your message. Please try again.";
        throw new Error(message);
      }

      setForm(EMPTY_FORM);
      setStatus("success");
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "We could not receive your message. Please try again.",
      );
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-app-bg px-4 py-6">
      <main className="mx-auto w-full max-w-lg">
        <div className="rounded-2xl bg-app-card p-5 shadow-md backdrop-blur-md sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <img
              src={wordFloodLogo}
              alt="WordFlood"
              className="h-12 w-12 rounded-xl"
            />
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Contact WordFlood
              </h1>
              <p className="text-sm text-muted-foreground">Send us a message</p>
            </div>
          </div>

          {status === "success" ? (
            <div className="space-y-5" role="status">
              <p className="rounded-xl bg-secondary/40 p-4 text-foreground">
                Thanks—your message has been received.
              </p>
              <Button
                type="button"
                className="w-full"
                onClick={() => setStatus("idle")}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  autoComplete="name"
                  maxLength={CONTACT_NAME_MAX_LENGTH}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  required
                />
                {errors.name ? (
                  <p id="name-error" className="text-sm text-destructive">
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  autoComplete="email"
                  inputMode="email"
                  maxLength={CONTACT_EMAIL_MAX_LENGTH}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  required
                />
                {errors.email ? (
                  <p id="email-error" className="text-sm text-destructive">
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  name="message"
                  value={form.message}
                  onChange={(event) =>
                    updateField("message", event.target.value)
                  }
                  rows={6}
                  maxLength={CONTACT_MESSAGE_MAX_LENGTH}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "message-error" : undefined
                  }
                  required
                />
                {errors.message ? (
                  <p id="message-error" className="text-sm text-destructive">
                    {errors.message}
                  </p>
                ) : null}
              </div>

              <div
                className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
                aria-hidden="true"
              >
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  name="website"
                  value={form.website}
                  onChange={(event) =>
                    updateField("website", event.target.value)
                  }
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {status === "error" ? (
                <p className="text-sm text-destructive" role="alert">
                  {submitError}
                </p>
              ) : null}

              <Button
                type="submit"
                className="w-full"
                disabled={status === "submitting"}
              >
                {status === "submitting" ? "Sending…" : "Send message"}
              </Button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-app-orange"
            >
              Back to the game
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
