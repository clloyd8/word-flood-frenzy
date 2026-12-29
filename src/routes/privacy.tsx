import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import wordFloodLogo from "@/assets/WordFloodApp.png";

const TITLE = "Privacy Policy | WordFlood";
const DESCRIPTION =
  "How WordFlood handles your information on wordflood.app and in the iPhone and Android apps, including ads, children's privacy and how to delete your data.";
const EMAIL = "nocodecharlie@gmail.com";
const EFFECTIVE_DATE = "December 29, 2026";

export const Route = createFileRoute("/privacy")({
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
  component: PrivacyPage,
});

const linkClass = "font-semibold text-app-orange underline underline-offset-4";

function Mail({ subject }: { subject?: string }) {
  const href = subject
    ? `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`
    : `mailto:${EMAIL}`;
  return (
    <a href={href} className={linkClass}>
      {EMAIL}
    </a>
  );
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {children}
    </a>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 space-y-3">
      <h2 className="text-xl font-bold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-5">{children}</ul>;
}

const CONTENTS: { id: string; title: string }[] = [
  { id: "who-we-are", title: "1. Who we are and what this policy covers" },
  { id: "no-account", title: "2. Playing without an account" },
  { id: "accounts", title: "3. Accounts and the leaderboard" },
  { id: "on-your-device", title: "4. What is kept on your device" },
  { id: "website-statistics", title: "5. Website visit statistics and cookies" },
  { id: "advertising", title: "6. Advertising in the mobile apps (Google AdMob)" },
  { id: "other-services", title: "7. Other services that receive data" },
  { id: "children", title: "8. Children's privacy" },
  { id: "how-we-use", title: "9. How we use information" },
  { id: "retention-security", title: "10. How long we keep data, and security" },
  { id: "your-rights", title: "11. Your rights" },
  { id: "data-removal", title: "12. Deleting your data" },
  { id: "transfers-changes", title: "13. International transfers and changes" },
  { id: "contact", title: "14. Contact us" },
];

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-app-bg px-4 py-6">
      <main className="mx-auto w-full max-w-2xl">
        <div className="rounded-2xl bg-app-card p-5 shadow-md backdrop-blur-md sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <img src={wordFloodLogo} alt="WordFlood" className="h-12 w-12 shrink-0 rounded-xl" />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-foreground">Privacy Policy</h1>
              <p className="text-sm text-muted-foreground">Effective {EFFECTIVE_DATE}</p>
            </div>
          </div>

          <div className="space-y-8 leading-relaxed text-foreground">
            <p>
              This policy explains what information WordFlood collects, why, who receives it, and
              the choices you have. To ask a question or have your data removed, email <Mail />.
            </p>

            <nav aria-label="Contents" className="rounded-xl bg-background/60 p-4">
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                Contents
              </h2>
              <ul className="space-y-1 text-sm">
                {CONTENTS.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="underline underline-offset-4 hover:text-app-orange">
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <Section id="who-we-are" title="1. Who we are and what this policy covers">
              <p>
                WordFlood ("we", "us") runs the WordFlood word game. This policy covers the website
                at wordflood.app and the WordFlood: Word Game apps for iPhone and Android. The
                website and the apps share the same accounts and the same leaderboard.
              </p>
            </Section>

            <Section id="no-account" title="2. Playing without an account">
              <p>
                You can play WordFlood without signing in. We do not ask for your name, email
                address or any other details, and we do not save your games or scores.
              </p>
              <p>
                When you submit a word, the word is sent to a public dictionary service to check
                that it is a real word. Only the word is sent. As with any internet request, that
                service can see the IP address the request comes from.
              </p>
            </Section>

            <Section id="accounts" title="3. Accounts and the leaderboard">
              <p>Creating an account is optional. If you create one, we keep:</p>
              <List>
                <li>the username you choose,</li>
                <li>your password, stored in protected form (we cannot read it),</li>
                <li>the scores you save, with the date and time of each.</li>
              </List>
              <p>
                Your username and scores are shown on the public leaderboard, which anyone can see
                on the website and in the apps. Please choose a username that does not reveal your
                real name or other personal details. Usernames that are inappropriate are not
                allowed.
              </p>
              <p>
                We do not ask for an email address when you create an account. Because of that, a
                forgotten password cannot be recovered. A small number of accounts created before
                this change still have the email address they signed up with; it is used only to
                sign in and is never shown to other players.
              </p>
              <p>
                If you use the Share Score button, your score and the words you found are passed to
                the app or service you pick, and that service's own privacy policy applies.
              </p>
            </Section>

            <Section id="on-your-device" title="4. What is kept on your device">
              <List>
                <li>
                  <strong>Sign-in session.</strong> When you sign in, a session is saved so you stay
                  signed in: in your browser's local storage on the website, and in protected
                  storage on your phone in the apps. It is removed when you sign out or delete your
                  account.
                </li>
                <li>
                  <strong>App preferences.</strong> The apps save a few small settings on your
                  phone, such as whether you have already seen an introduction. These never leave
                  your device.
                </li>
              </List>
            </Section>

            <Section id="website-statistics" title="5. Website visit statistics and cookies">
              <p>This section applies to the website, wordflood.app.</p>
              <p>
                We use visitor analytics provided by Lovable, the platform that hosts the website.
                It uses no cookies, stores nothing on your device, does not keep IP addresses and
                does not identify you. Lovable collects this data for us.{" "}
                <Ext href="https://lovable.dev/privacy">Lovable's privacy policy</Ext> explains how
                it handles it.
              </p>
              <p>It records:</p>
              <List>
                <li>the pages visited and where visitors came from,</li>
                <li>country, browser, operating system and device type (desktop, mobile or tablet),</li>
                <li>how long visitors stay and how fast pages load,</li>
                <li>errors that happen on the site,</li>
                <li>which buttons and links are clicked.</li>
              </List>
              <p>
                We record clicks and other actions for every visitor, unless your browser sends a
                Global Privacy Control signal. We count basic visit statistics for every visitor:
                pages visited, time on page, page speed and errors. This uses no cookies and doesn't
                identify you.
              </p>
              <p>Detailed data is kept for 90 days and daily summaries for a year.</p>
              <p>
                <strong>Cookies.</strong> Our hosting provider sets one strictly necessary cookie.
                It makes sure every page you load comes from the same version of the site. It holds
                no information about you and expires within 7 days. The website sets no advertising
                cookies and shows no ads.
              </p>
            </Section>

            <Section id="advertising" title="6. Advertising in the mobile apps (Google AdMob)">
              <p>
                The iPhone and Android apps may show ads provided by Google AdMob, an advertising
                service run by Google. The website does not show ads. In the apps, ads appear only
                under the game board or between rounds, never in the middle of a round.
              </p>
              <p>
                To deliver and measure ads, limit how often you see the same ad and prevent fraud,
                Google's advertising software inside the app may collect and use:
              </p>
              <List>
                <li>
                  your device's advertising identifier (the Advertising ID on Android, or the IDFA
                  on iPhone where permitted),
                </li>
                <li>your IP address, which can indicate your approximate location,</li>
                <li>
                  device and app details, such as device model, operating system version, language,
                  screen size, mobile network and app version,
                </li>
                <li>ad activity, such as which ads were shown and whether they were tapped,</li>
                <li>diagnostic information, such as crash and performance data for the ads.</li>
              </List>
              <p>
                This information goes to Google directly from your device. We do not receive it in a
                form that identifies you, and we do not give Google your email address, username or
                scores.
              </p>
              <p>
                <strong>Child-appropriate, non-personalized ads.</strong> Because WordFlood is open
                to players of all ages, we ask Google to treat ad requests from the apps as
                child-directed and to serve only non-personalized ads that are suitable for a
                general audience. Non-personalized ads are chosen from context, such as the app
                being a word game and your general location, not from a profile of your interests
                or your activity in other apps.
              </p>
              <p>
                <strong>Consent and permissions.</strong> Where the law requires it, such as in the
                European Economic Area, the United Kingdom and Switzerland, the app asks for your
                choice before ads use your device's identifiers, and you can change that choice
                later. On iPhone, the advertising identifier is only available to an app if you
                allow tracking; WordFlood works the same either way.
              </p>
              <p>
                <strong>Your controls.</strong>
              </p>
              <List>
                <li>
                  <strong>iPhone:</strong> Settings &gt; Privacy &amp; Security &gt; Tracking, to
                  stop apps from asking to track; and Settings &gt; Privacy &amp; Security &gt;
                  Apple Advertising.
                </li>
                <li>
                  <strong>Android:</strong> Settings &gt; Privacy &gt; Ads (or Settings &gt; Google
                  &gt; Ads), to reset or delete your Advertising ID.
                </li>
                <li>
                  <strong>Google:</strong> manage ad settings at{" "}
                  <Ext href="https://adssettings.google.com">adssettings.google.com</Ext>.
                </li>
              </List>
              <p>
                Google's use of this information is described in{" "}
                <Ext href="https://policies.google.com/privacy">Google's Privacy Policy</Ext> and in{" "}
                <Ext href="https://policies.google.com/technologies/partner-sites">
                  How Google uses information from sites or apps that use its services
                </Ext>
                .
              </p>
            </Section>

            <Section id="other-services" title="7. Other services that receive data">
              <p>We rely on a small number of outside services to run WordFlood:</p>
              <List>
                <li>
                  <strong>Lovable</strong> hosts the website and stores accounts, usernames and
                  scores in its cloud database, and provides the website statistics described above.
                </li>
                <li>
                  <strong>Free Dictionary API</strong> (dictionaryapi.dev) receives each word you
                  submit, to check that it is a real word.
                </li>
                <li>
                  <strong>Google Fonts</strong> supplies the lettering used on the website. Your
                  browser downloads it from Google, which receives your IP address and browser
                  details when it does.
                </li>
                <li>
                  <strong>Google AdMob</strong> provides ads in the mobile apps, as described in
                  section 6.
                </li>
                <li>
                  <strong>Apple App Store and Google Play</strong> handle downloads and updates of
                  the apps under their own privacy policies. They may give us summary figures such
                  as download counts and crash reports, which do not identify you.
                </li>
              </List>
              <p>
                We may also disclose information if the law requires it, or to protect the safety
                and rights of our players, the public or WordFlood.
              </p>
            </Section>

            <Section id="children" title="8. Children's privacy">
              <p>
                WordFlood is suitable for all ages, and children are welcome to play. We have
                designed it so that a child can play without giving us any personal information:
              </p>
              <List>
                <li>No account is needed to play, and nothing about a guest player is saved.</li>
                <li>
                  We do not knowingly collect personal information from a child under 13 (or under
                  the age of digital consent where they live, which can be up to 16) without a
                  parent's or guardian's permission.
                </li>
                <li>
                  Creating an account asks only for a username and a password, never an email
                  address, real name, age or contact details. A child under that age should create
                  an account only with a parent's or guardian's permission, using a username that
                  does not identify the child.
                </li>
                <li>
                  Ads in the apps are requested as child-directed and non-personalized, as described
                  in section 6. We do not use children's information for targeted advertising.
                </li>
                <li>The game has no chat, messaging or photo sharing between players.</li>
              </List>
              <p>
                <strong>Parents and guardians:</strong> if you believe your child has given us
                personal information without your permission, or you would like to see, correct or
                delete your child's information, email <Mail subject="Child's data" />. We will
                remove it once we have confirmed the request.
              </p>
            </Section>

            <Section id="how-we-use" title="9. How we use information">
              <p>We use the information described above only to:</p>
              <List>
                <li>run the game and check the words you submit,</li>
                <li>sign you in and keep your account,</li>
                <li>save your scores and show the leaderboards,</li>
                <li>understand how the website is used and fix errors,</li>
                <li>show ads in the mobile apps,</li>
                <li>keep the game fair and secure, and answer your messages.</li>
              </List>
              <p>
                We do not sell your personal information. We do not send marketing emails, and we
                do not build advertising profiles about our players.
              </p>
              <p>
                Where the law asks for a legal basis, we rely on: providing the service you asked
                for (accounts, scores and leaderboards); our legitimate interest in running,
                securing and improving the game; and your consent where it is required, for example
                for certain advertising choices.
              </p>
            </Section>

            <Section id="retention-security" title="10. How long we keep data, and security">
              <List>
                <li>
                  Account details, usernames and scores are kept until you delete your account or
                  ask us to delete them.
                </li>
                <li>
                  Website statistics are kept for 90 days in detail and for a year as daily
                  summaries.
                </li>
                <li>
                  Emails you send us are kept only as long as needed to deal with your request.
                </li>
                <li>Information collected by Google for ads is kept under Google's own policies.</li>
              </List>
              <p>
                We take reasonable steps to protect your information, including limiting who can
                reach account data and letting players see only what the leaderboard shows. No
                system can be guaranteed to be completely secure, so please use a password you do
                not use anywhere else.
              </p>
            </Section>

            <Section id="your-rights" title="11. Your rights">
              <p>Depending on where you live, you may have the right to:</p>
              <List>
                <li>know what personal information we hold about you and receive a copy,</li>
                <li>have incorrect information corrected,</li>
                <li>have your information deleted,</li>
                <li>object to or restrict how we use it,</li>
                <li>withdraw a consent you gave, such as an advertising choice,</li>
                <li>not be treated differently for using any of these rights.</li>
              </List>
              <p>
                <strong>Europe and the United Kingdom.</strong> If you are in the European Economic
                Area, the United Kingdom or Switzerland, you have these rights under local data
                protection law, and you may also complain to your local data protection authority.
              </p>
              <p>
                <strong>California and other US states.</strong> Residents may ask to know, correct
                or delete their personal information. We do not sell personal information, and we
                do not share it for cross-context behavioral advertising.
              </p>
              <p>
                To use any of these rights, email <Mail subject="Privacy request" />. We will answer
                within 30 days. Tell us your username, and we may ask a question or two about the
                account so we can be sure the request is yours.
              </p>
            </Section>

            <Section id="data-removal" title="12. Deleting your data">
              <p>You can have your data removed in either of two ways:</p>
              <List>
                <li>
                  <strong>In the app.</strong> Open the Account screen in the iPhone or Android app
                  and choose Delete Account. This removes your account straight away, on the
                  website too.
                </li>
                <li>
                  <strong>By email.</strong> Write to <Mail subject="Delete my data" /> with the
                  subject "Delete my data" and tell us your username. You do not need the app
                  installed. We may ask a question or two about the account to be sure it is yours.
                  We will delete your data within 30 days and confirm by email.
                </li>
              </List>
              <p>
                Deleting your account removes your username, password and every
                score you saved, including your entries on the leaderboard. This cannot be undone.
                You can also ask us to delete only some of your data, such as particular scores,
                without closing your account.
              </p>
              <p>
                If you played without an account, we hold nothing about you to delete. To clear
                information held by Google for ads, use the controls in section 6.
              </p>
            </Section>

            <Section id="transfers-changes" title="13. International transfers and changes">
              <p>
                WordFlood can be played from anywhere, and the services we use may store and process
                information in countries other than your own, including the United States. Data
                protection laws there may differ from those where you live.
              </p>
              <p>
                We may update this policy from time to time, for example when we add a feature. We
                will post the new version on this page and change the effective date at the top. If
                a change is significant, we will also make it clear on the website or in the apps.
              </p>
            </Section>

            <Section id="contact" title="14. Contact us">
              <p>
                For privacy questions, requests about your data, or data removal, email <Mail />.
              </p>
            </Section>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-app-orange"
            >
              Back to the game
            </Link>
            <Link
              to="/contact"
              className="text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-app-orange"
            >
              Contact WordFlood
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
