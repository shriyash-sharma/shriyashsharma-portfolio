/**
 * Contact form endpoint.
 *
 * Validates the submission, applies a per-IP rate limit, and silently drops
 * honeypot-filled (bot) submissions. Messages are delivered through Resend to
 * `siteConfig.author.email` (hello@shriyashsharma.com).
 */

import { NextResponse } from "next/server";
import { Resend } from "resend";

import { checkRateLimit, getRequestClientIp } from "@/lib/api/rate-limit";
import { siteConfig } from "@/lib/constants/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_NAME = 120;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_FROM_EMAIL = `${siteConfig.author.name} <${siteConfig.author.email}>`;

type ContactSubmission = {
  name: string;
  email: string;
  message: string;
};

type DeliveryResult = "sent" | "unconfigured" | "failed";

function parseSubmission(body: unknown): ContactSubmission | { error: string } {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body." };
  }

  const record = body as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";

  if (!name || name.length > MAX_NAME) {
    return { error: "Please enter your name." };
  }
  if (!EMAIL_PATTERN.test(email) || email.length > MAX_EMAIL) {
    return { error: "Please enter a valid email address." };
  }
  if (message.length < 10 || message.length > MAX_MESSAGE) {
    return { error: "Please enter a message (10–5000 characters)." };
  }

  return { name, email, message };
}

function headerSafe(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function contactFromAddress(): string {
  return process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
}

async function deliverContactEmail(
  submission: ContactSubmission,
  to: string
): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return "unconfigured";
  }

  const from = contactFromAddress();
  const safeName = headerSafe(submission.name);
  const safeEmail = headerSafe(submission.email);
  const resend = new Resend(apiKey);

  try {
    const { error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: safeEmail,
      subject: `Portfolio contact from ${safeName}`,
      text: [
        `Name: ${submission.name}`,
        `Email: ${submission.email}`,
        "",
        submission.message,
      ].join("\n"),
      html: [
        `<p><strong>Name:</strong> ${escapeHtml(submission.name)}</p>`,
        `<p><strong>Email:</strong> ${escapeHtml(submission.email)}</p>`,
        `<p>${escapeHtml(submission.message).replaceAll("\n", "<br />")}</p>`,
      ].join(""),
    });

    if (error) {
      console.error("Contact email delivery failed.");
      return "failed";
    }
  } catch {
    console.error("Contact email delivery failed.");
    return "failed";
  }

  return "sent";
}

export async function POST(request: Request) {
  const rate = checkRateLimit(`contact:${getRequestClientIp(request)}`, {
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: real users never see or fill the `company` field.
  if (body && typeof body === "object" && (body as Record<string, unknown>).company) {
    return NextResponse.json({ ok: true });
  }

  const submission = parseSubmission(body);
  if ("error" in submission) {
    return NextResponse.json({ error: submission.error }, { status: 400 });
  }

  const delivered = await deliverContactEmail(submission, siteConfig.author.email);
  if (delivered === "unconfigured") {
    return NextResponse.json(
      { error: "email_not_configured" },
      { status: 503 }
    );
  }
  if (delivered === "failed") {
    return NextResponse.json(
      { error: "Could not send your message. Please try again." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
