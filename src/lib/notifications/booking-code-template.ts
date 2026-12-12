/** Fixed transactional content. Never include recipient/contact/visit details. */
export function bookingCodeEmail(code: string) {
  if (!/^\d{6}$/.test(code))
    throw new Error("Invalid verification code format");
  return {
    subject: "Your appointment email verification code",
    textContent: [
      "Verify your email",
      "",
      "Use this code to continue your appointment request:",
      "",
      code,
      "",
      "This code expires 10 minutes after it was requested. Only the newest code works.",
      "Enter it only on the website where you requested it. Do not share it.",
      "",
      "Verifying your email does not confirm an appointment. Staff must review your request.",
      "",
      "If you did not request this code, ignore this email.",
    ].join("\n"),
    htmlContent: `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Verify your email</title></head>
<body style="margin:0;padding:0;background:#e2f0f0;color:#2b2b2b;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#e2f0f0;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#f8fbfa;border:1px solid #b9cfd3;border-radius:20px;">
<tr><td style="padding:28px 28px 20px;background:#36565f;color:#e2f0f0;border-radius:20px 20px 0 0;">
<p style="margin:0 0 10px;font-size:12px;letter-spacing:2px;">APPOINTMENT REQUEST</p>
<h1 style="margin:0;font-size:28px;line-height:1.25;font-weight:600;">Verify your email</h1></td></tr>
<tr><td style="padding:28px;">
<p style="margin:0 0 22px;font-size:16px;line-height:1.65;">Use the code below to continue your appointment request.</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:22px 12px;background:#e2f0f0;border:1px solid #b9cfd3;border-radius:12px;">
<p style="margin:0 0 10px;font-size:12px;color:#36565f;">YOUR VERIFICATION CODE</p>
<p style="margin:0;font-size:32px;font-weight:700;line-height:1.4;letter-spacing:6px;color:#141414;font-variant-numeric:tabular-nums;">${code}</p>
</td></tr></table>
<p style="margin:20px 0 12px;font-size:14px;line-height:1.65;color:#36565f;"><strong>Expires 10 minutes after your request.</strong> Only the newest code works.</p>
<p style="margin:0 0 22px;font-size:14px;line-height:1.65;">Enter this code only on the website where you requested it. Do not share it.</p>
<p style="margin:0;padding-top:20px;border-top:1px solid #b9cfd3;font-size:14px;line-height:1.65;">Email verification does not confirm an appointment. Staff must review your request.</p>
</td></tr></table>
<p style="max-width:520px;margin:18px 0 0;font-size:12px;line-height:1.6;color:#36565f;">If you did not request this code, you can ignore this email.</p>
</td></tr></table></body></html>`,
  };
}
