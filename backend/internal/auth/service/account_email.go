package service

import (
	"fmt"
	"html"
)

const verificationEmailSubject = "Verify your EduNexus email address"

func verificationEmail(link string) string {
	return accountEmail(
		link,
		"Verify your email address",
		"Please confirm this email address to complete verification for your EduNexus account.",
		"Verify email address",
		"If you did not request this email, you can ignore it.",
	)
}

func accountEmail(link, heading, description, action, notice string) string {
	return fmt.Sprintf(`
<table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="background-color:#f5f3fa;font-family:Arial,sans-serif;color:#211934;">
  <tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e7e0f2;border-radius:12px;">
      <tr><td style="padding:22px 24px;border-bottom:1px solid #e7e0f2;color:#512e83;font-size:20px;font-weight:bold;">EduNexus</td></tr>
      <tr><td style="padding:24px;font-size:16px;line-height:1.55;">
        <h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;">%s</h1>
        <p style="margin:0 0 20px;">%s</p>
        <table role="presentation" cellspacing="0" cellpadding="0" style="margin-bottom:20px;">
          <tr><td bgcolor="#5b358e" style="border-radius:8px;"><a href="%s" style="display:inline-block;padding:12px 18px;color:#ffffff;text-decoration:none;font-weight:bold;">%s</a></td></tr>
        </table>
        <p style="margin:0 0 12px;">This link expires in 24 hours.</p>
        <p style="margin:0;color:#4f4662;">%s</p>
      </td></tr>
      <tr><td style="padding:18px 24px;border-top:1px solid #e7e0f2;font-size:14px;line-height:1.5;color:#4f4662;">
        If the button does not open, copy this address into your browser.
        <div style="margin-top:6px;word-break:break-all;">%s</div>
      </td></tr>
    </table>
  </td></tr>
</table>
`, html.EscapeString(heading), html.EscapeString(description), html.EscapeString(link),
		html.EscapeString(action), html.EscapeString(notice), html.EscapeString(link))
}
