package email

import (
	"context"
	"fmt"
	"net/smtp"
	"strings"
	"time"
)

type Mailer struct {
	host        string
	port        string
	login       string
	password    string
	senderEmail string
	senderName  string
}

func NewMailer(host, port, login, password, senderEmail, senderName string) *Mailer {
	return &Mailer{
		host:        host,
		port:        port,
		login:       login,
		password:    password,
		senderEmail: senderEmail,
		senderName:  senderName,
	}
}

func (m *Mailer) SendVerificationEmail(ctx context.Context, toEmail, verifyURL string) error {
	subject := "Verifikasi email tip.ly kamu"
	textBody := fmt.Sprintf(
		"Satu langkah lagi buat gabung di tip.ly.\n\n"+
			"Buka link ini untuk lanjut mendaftar:\n%s\n\n"+
			"Link ini berlaku 1 jam. Kalau kamu tidak meminta ini, abaikan saja email ini.",
		verifyURL,
	)
	htmlBody := buildVerificationHTML(verifyURL)

	msg := buildMessage(m.senderName, m.senderEmail, toEmail, subject, textBody, htmlBody)

	auth := smtp.PlainAuth("", m.login, m.password, m.host)
	addr := m.host + ":" + m.port
	return smtp.SendMail(addr, auth, m.senderEmail, []string{toEmail}, msg)
}

// Font kustom (web font atau gambar) tidak reliable di email — Gmail
// memblokir custom @font-face maupun data: URI gambar. Jadi cukup pakai
// monospace bawaan sistem penerima; tetap kelihatan "pixel-ish" tanpa
// bergantung pada apa pun yang bisa diblokir klien email.
const monoFontStack = "'Courier New',Courier,monospace"

func buildVerificationHTML(verifyURL string) string {
	year := time.Now().Year()
	return fmt.Sprintf(`<!doctype html>
<html>
<head>
	<meta charset="UTF-8">
</head>
<body style="margin:0;padding:0;background:#000000;">
	<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="background:#000000;padding:32px 16px;">
		<tr>
			<td align="center">
				<table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#000000;border:2px solid rgba(255,255,255,0.15);">
					<tr>
						<td style="padding:20px 28px;border-bottom:2px solid rgba(255,255,255,0.15);font-family:%s;color:#ffffff;">
							<span style="font-size:16px;">&hearts;</span>
							<span style="font-size:14px;font-weight:bold;letter-spacing:1px;">&nbsp;tip.ly</span>
						</td>
					</tr>
					<tr>
						<td style="padding:32px 28px;font-family:%s;color:#ffffff;">
							<div style="font-size:16px;font-weight:bold;color:#ffffff;text-shadow:2px 2px 0px #ff00ff;margin-bottom:20px;">
								Satu langkah lagi!
							</div>
							<p style="font-size:13px;line-height:1.7;color:#cbd5e1;margin:0 0 24px;">
								Klik tombol di bawah untuk melanjutkan pendaftaran akun tip.ly kamu.
							</p>
							<table role="presentation" cellpadding="0" cellspacing="0">
								<tr>
									<td style="background:#8b008b;border:2px solid #ffffff;">
										<a href="%s" style="display:inline-block;padding:14px 28px;font-family:%s;font-size:12px;font-weight:bold;color:#ffffff;text-decoration:none;text-transform:uppercase;">
											Lanjutkan Pendaftaran
										</a>
									</td>
								</tr>
							</table>
							<p style="font-size:12px;line-height:1.7;color:#94a3b8;margin:28px 0 0;">
								Atau salin link ini ke browser kamu:<br>
								<a href="%s" style="color:#22d3ee;word-break:break-all;">%s</a>
							</p>
							<p style="font-size:11px;line-height:1.6;color:#64748b;margin:20px 0 0;border-top:1px solid rgba(255,255,255,0.15);padding-top:16px;">
								Link ini berlaku selama 1 jam. Kalau kamu tidak meminta ini, abaikan saja email ini.
							</p>
						</td>
					</tr>
					<tr>
						<td style="padding:20px 28px;border-top:2px solid rgba(255,255,255,0.15);font-family:%s;color:#64748b;font-size:10px;line-height:1.6;text-align:center;">
							Platform dukungan untuk kreator Indonesia.<br>
							&copy; %d tip.ly. Semua hak dilindungi.
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>
</html>`, monoFontStack, monoFontStack, verifyURL, monoFontStack, verifyURL, verifyURL, monoFontStack, year)
}

func buildMessage(fromName, fromEmail, toEmail, subject, textBody, htmlBody string) []byte {
	const boundary = "tiply-boundary-42"

	var b strings.Builder
	b.WriteString(fmt.Sprintf("From: %s <%s>\r\n", fromName, fromEmail))
	b.WriteString(fmt.Sprintf("To: %s\r\n", toEmail))
	b.WriteString(fmt.Sprintf("Subject: %s\r\n", subject))
	b.WriteString("MIME-Version: 1.0\r\n")
	b.WriteString(fmt.Sprintf("Content-Type: multipart/alternative; boundary=\"%s\"\r\n", boundary))
	b.WriteString("\r\n")

	b.WriteString(fmt.Sprintf("--%s\r\n", boundary))
	b.WriteString("Content-Type: text/plain; charset=UTF-8\r\n")
	b.WriteString("\r\n")
	b.WriteString(textBody)
	b.WriteString("\r\n\r\n")

	b.WriteString(fmt.Sprintf("--%s\r\n", boundary))
	b.WriteString("Content-Type: text/html; charset=UTF-8\r\n")
	b.WriteString("\r\n")
	b.WriteString(htmlBody)
	b.WriteString("\r\n\r\n")

	b.WriteString(fmt.Sprintf("--%s--\r\n", boundary))

	return []byte(b.String())
}
