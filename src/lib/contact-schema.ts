import { z } from "zod/v4";

export const CONTACT_NAME_MAX_LENGTH = 100;
export const CONTACT_EMAIL_MAX_LENGTH = 255;
export const CONTACT_MESSAGE_MAX_LENGTH = 2000;

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(CONTACT_NAME_MAX_LENGTH, "Name must be 100 characters or fewer"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(CONTACT_EMAIL_MAX_LENGTH, "Email must be 255 characters or fewer"),
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(
      CONTACT_MESSAGE_MAX_LENGTH,
      "Message must be 2,000 characters or fewer",
    ),
  website: z.string().trim().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export function isHoneypotFilled(website: string | undefined): boolean {
  return (website ?? "").length > 0;
}
