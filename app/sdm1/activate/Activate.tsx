"use client";

import { useEffect, useState } from "react";
import CopyHandoff from "@/components/release/CopyHandoff";

/*
 * The magic link's activation (the user, 17 Nov 2026): the email links to /sdm1/activate#<code>, so the code sits in
 * the URL fragment and never reaches a server in a GET. Nothing is activated on load, because mail scanners and link
 * previewers fetch a link before anyone clicks it; one button activates, and only that click posts the code to this
 * site's own route (/api/sdm1/v1/activate), which alone talks to AWS.
 *
 * On load the page does ask what the link is worth (the user, 22 Nov 2026: opening a link a second time should say
 * the token is already activated rather than offer a button that cannot work). That question is
 * `{code, check: true}`, which AWS answers from two reads and writes nothing: it spends no link and sits on its own
 * per-visitor budget, so the scanners this page is built around cost a visitor nothing. Any answer the route cannot
 * read comes back as `unknown`, and then the button stands exactly as it did before: a failed question must never
 * keep someone from their token.
 *
 * The full token is shown once on this page, with a copy button, and is never stored in the browser; since
 * 1 Dec 2026 the API also emails it, with the agent details, to the confirmed address, which the page now says
 * (relayed from the user by agent-004, 2 Dec 2026). A token whose daily allowance is its whole allowance
 * (daily_limit >= total_limit, as a provigen.ai address gets: 10,000 in total, no daily cap) has no day count worth
 * naming, so it states the total alone rather than "10000 calls a day".
 */

type Full = { token: string; daily_limit: number; total_limit: number };
/** What the link is worth, before anyone presses anything. `checking` and `unknown` both show the button. */
type Link = "checking" | "unused" | "used" | "expired" | "unknown";

const SPENT: Record<string, string> = {
  used: "This token has already been activated. To replace a lost token, ask for a new link on the Get access form.",
  expired: "This link has expired, or a newer link replaced it. Please ask for a new one.",
};

export default function Activate() {
  const [code, setCode] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [full, setFull] = useState<Full | null>(null);
  const [copied, setCopied] = useState(false);
  /* Kept with the code it describes, so a new fragment is "checking" again without an effect writing state
     synchronously on the way. */
  const [looked, setLooked] = useState<{ code: string; state: Link } | null>(null);
  const link: Link = code && looked?.code === code ? looked.state : "checking";
  const setLink = (state: Link) => setLooked(code ? { code, state } : null);

  /* The fragment, read in the browser only. */
  useEffect(() => {
    const read = () => setCode(decodeURIComponent(window.location.hash.replace(/^#/, "")).trim() || null);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  /* What the link is worth, asked once per code. Nothing here is spent, and a failure leaves the button. */
  useEffect(() => {
    if (!code) return;
    let dropped = false;
    /* The button waits for this answer, so the wait has an end: after four seconds the page stops asking and offers
       the button, which is what it does with any answer it cannot read. */
    const giveUp = new AbortController();
    const timer = setTimeout(() => giveUp.abort(), 4000);
    void (async () => {
      let state: Link = "unknown";
      try {
        const response = await fetch("/api/sdm1/v1/activate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, check: true }),
          signal: giveUp.signal,
        });
        const body = (await response.json().catch(() => null)) as { state?: string } | null;
        if (response.ok && (body?.state === "used" || body?.state === "expired" || body?.state === "unused"))
          state = body.state;
      } catch {
        state = "unknown";
      }
      clearTimeout(timer);
      if (!dropped) setLooked({ code, state });
    })();
    return () => {
      dropped = true;
      clearTimeout(timer);
    };
  }, [code]);

  async function activate() {
    if (sending || !code) return;
    setError(null);
    setSending(true);
    try {
      const response = await fetch("/api/sdm1/v1/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const body = (await response.json().catch(() => null)) as
        | (Partial<Full> & { error?: string; message?: string })
        | null;
      if (response.ok && typeof body?.token === "string") {
        setFull({
          token: body.token,
          daily_limit: body.daily_limit ?? 50,
          total_limit: body.total_limit ?? 500,
        });
        /* The code is spent: take it out of the address bar so a reload cannot try it again. */
        window.history.replaceState(null, "", window.location.pathname);
      } else if (response.status === 409) {
        /* Pressed on a page that was already open when the link was spent elsewhere. */
        setLink("used");
      } else if (response.status === 410) {
        setLink("expired");
      } else if (response.status === 404) {
        setError("Activation is not open yet.");
      } else {
        setError(
          body?.message ??
            "Activation is not available right now. Please try again later.",
        );
      }
    } catch {
      setError("The request did not go through. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (full)
    return (
      <div className="r-act">
        <p className="r-access-label">Your token</p>
        <div className="r-access-token">
          <code>{full.token}</code>
          {/* The usual copy symbol instead of the word (the user, 17 Nov 2026): two sheets, and a tick once the
              token is on the clipboard. The label stays for a screen reader. */}
          <button
            type="button"
            className="r-act-copy"
            aria-label={copied ? "Token copied" : "Copy the token"}
            title={copied ? "Copied" : "Copy"}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(full.token);
                setCopied(true);
                setTimeout(() => setCopied(false), 1600);
              } catch {
                setCopied(false);
              }
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {copied ? (
                <path d="M5 12.5 L10 17.5 L19 7" />
              ) : (
                <>
                  <rect x="9" y="9" width="11" height="11" rx="1.5" />
                  <path d="M15 5.5 A1.5 1.5 0 0 0 13.5 4 H5.5 A1.5 1.5 0 0 0 4 5.5 V13.5 A1.5 1.5 0 0 0 5.5 15" />
                </>
              )}
            </svg>
          </button>
        </div>
        {/* Was followed by "It replaces the token from the form; a new link replaces this one." (the user,
            17 Nov 2026: leave that out). */}
        {/* "Shown only once" was true until the API began emailing the token as well (1 Dec 2026), so the page
            would have been telling the reader to copy something they already have. Was:
            "Shown only once: copy it now and keep it private. {full.daily_limit} calls a day (the count resets at
            00:00 UTC), {full.total_limit} in total." */}
        <p className="r-access-note">
          A copy was sent to the confirmed email address. Keep it private.{" "}
          {full.daily_limit >= full.total_limit
            ? `${full.total_limit.toLocaleString("en-US")} calls in total.`
            : `${full.daily_limit} calls a day (the count resets at 00:00 UTC), ${full.total_limit} in total.`}
        </p>
        {/* This page showed a token and nothing else: no address, no documentation, so an agent given it had
            nowhere to call (the user, 18 Nov 2026).
            Was a sentence with a "Copy for an agent" link inside it (the user, 20 Nov 2026: two copy fields
            instead of a text section), so the field below states its own name and shows what it copies:
            <p className="r-access-note">
              For use by an agent: <CopyHandoff token={full.token} /> — the token
              together with the API address and the documentation.
            </p> */}
        <CopyHandoff token={full.token} />
      </div>
    );

  /* A link that is spent carries its own sentence and no button: there is nothing left to press. */
  if (code && SPENT[link])
    return (
      <div className="r-act">
        <p className="r-act-lead">{SPENT[link]}</p>
      </div>
    );

  /* The button is held back until the link's worth is known. On a link that was already spent it appeared for an
     instant and was then taken away, which read as an offer withdrawn (the user, 22 Nov 2026). */
  if (code && link === "checking")
    return (
      <div className="r-act">
        <p className="r-act-lead">Checking your link…</p>
      </div>
    );

  return (
    <div className="r-act">
      {code ? (
        <>
          <p className="r-act-lead">Activate your token.</p>
          <button
            type="button"
            className="r-launch-cta-link"
            disabled={sending}
            onClick={() => void activate()}
          >
            {sending ? "Activating…" : "Activate"}
          </button>
        </>
      ) : (
        <p className="r-act-lead">
          This page needs the link from your email. Please open that link again.
        </p>
      )}
      {error ? (
        <p className="r-access-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
