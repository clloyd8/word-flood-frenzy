import { createFileRoute, Link } from "@tanstack/react-router";

import wordFloodLogo from "@/assets/WordFloodApp.png";

const TITLE = "Contact WordFlood";
const DESCRIPTION =
  "Questions, comments, or concerns about WordFlood? Email nocodecharlie@gmail.com.";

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

function ContactPage() {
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
            </div>
          </div>

          <p className="text-foreground">
            Questions, comments, or concerns? Please email{" "}
            <a
              href="mailto:nocodecharlie@gmail.com"
              className="font-semibold text-app-orange underline underline-offset-4"
            >
              nocodecharlie@gmail.com
            </a>
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-app-orange"
            >
              Back to the game
            </Link>
            <Link
              to="/privacy"
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-app-orange"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
