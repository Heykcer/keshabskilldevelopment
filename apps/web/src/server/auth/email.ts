export interface RecoveryEmailResult {
  delivered: boolean;
  provider: string;
}

/**
 * Dispatches a password recovery email via Resend if RESEND_API_KEY is configured.
 * Never logs raw recovery tokens to stdout in production.
 */
export async function sendPasswordResetEmail(params: {
  to: string;
  resetUrl: string;
  fullName?: string | null;
}): Promise<RecoveryEmailResult> {
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM ?? "no-reply@keshabskill.org";

  if (!resendKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[auth:recovery] Email provider (RESEND_API_KEY) not configured; reset email queued for ${params.to}. Configure RESEND_API_KEY + EMAIL_FROM for outbound delivery.`
      );
    }
    return { delivered: false, provider: "unconfigured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: params.to,
        subject: "KSDF Student Portal — Password Reset Request",
        text: [
          `Hello ${params.fullName ?? "Learner"},`,
          "",
          "We received a request to reset your KSDF Student Portal password.",
          `Use this link within 30 minutes: ${params.resetUrl}`,
          "",
          "If you did not request this, you can safely ignore this email.",
        ].join("\n"),
      }),
    });
    return { delivered: res.ok, provider: "resend" };
  } catch (err) {
    console.error("[auth:recovery] Failed to send email:", err);
    return { delivered: false, provider: "resend" };
  }
}
