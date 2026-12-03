export function passwordResetEmail(link) {
  const subject = "Atur ulang kata sandi LunaLoop";
  const instructions =
    "Gunakan tautan ini untuk membuat kata sandi baru. Tautan berlaku 30 menit dan hanya bisa digunakan sekali.";
  const notice =
    "Abaikan email ini jika kamu tidak meminta penggantian kata sandi.";

  return {
    subject,
    text: `${subject}\n\n${instructions}\n\n${link.href}\n\n${notice}`,
    html: `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#f9f8f3;font-family:Arial,sans-serif;color:#262d23">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f9f8f3">
    <tr>
      <td align="center" style="padding:32px 16px">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px">
          <tr>
            <td style="padding:0 0 20px;font-family:Georgia,serif;font-size:32px;color:#344538">lunaloop.</td>
          </tr>
          <tr>
            <td style="padding:32px 28px;background-color:#ffffff;border:1px solid #dadcd0;border-top:4px solid #344538;border-radius:8px">
              <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:31px;line-height:1.2;font-weight:normal">Atur ulang kata sandi</h1>
              <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#5d6557">${instructions}</p>
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td bgcolor="#344538" style="border-radius:6px">
                    <a href="${link.href}" style="display:inline-block;padding:14px 22px;color:#ffffff;font-size:16px;font-weight:bold;line-height:1.4;text-decoration:none">Atur Ulang Kata Sandi</a>
                  </td>
                </tr>
              </table>
              <p style="margin:28px 0 0;padding-top:20px;border-top:1px solid #dadcd0;font-size:14px;line-height:1.55;color:#5d6557">${notice}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
  };
}
