const nodemailer = require('nodemailer');

let cachedTransporter = null;
let lastTestMail = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'c1700065.ferozo.com',
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
  return cachedTransporter;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getPublicFrontendUrl() {
  // Regla FSC: SIEMPRE dominio público fullscreencode.com en enlaces para humanos (jamás el VPS)
  const raw = process.env.FRONTEND_URL || 'https://fullscreencode.com/rainbowgun';
  return raw.replace(/\/+$/, '');
}

async function sendResetPasswordEmail({ email, username, token }) {
  const baseUrl = getPublicFrontendUrl();
  const resetUrl = `${baseUrl}/?reset=${encodeURIComponent(token)}`;
  const safeUser = escapeHtml(username || 'Meowl');
  const fromAddress = process.env.SMTP_USER || 'info@fullscreencode.com';

  const mailOptions = {
    from: `"MEOWL AURA · Fullscreen Code" <${fromAddress}>`,
    to: email,
    subject: 'Recuperación de contraseña - MEOWL AURA 2027',
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; background-color: #0d0d16; color: #f1f5f9; padding: 36px 28px; border-radius: 20px; border: 1px solid rgba(242, 116, 233, 0.35); box-shadow: 0 8px 28px rgba(0, 0, 0, 0.55);">
        <div style="text-align: center; margin-bottom: 22px;">
          <h1 style="margin: 0; color: #ff8ef6; font-size: 26px; font-weight: 900; letter-spacing: 0.5px;">
            MEOWL <span style="color: #00f5ff;">AURA</span> 2027
          </h1>
          <p style="margin: 6px 0 0; font-size: 12px; color: #94a3b8; letter-spacing: 1.5px; text-transform: uppercase;">
            Fullscreen Code · Sistema de Cuentas
          </p>
        </div>

        <div style="background: rgba(255, 255, 255, 0.04); padding: 28px 24px; border-radius: 16px; border: 1px solid rgba(0, 245, 255, 0.16);">
          <h2 style="color: #ffffff; margin-top: 0; font-size: 20px;">¿Olvidaste tu contraseña, @${safeUser}?</h2>
          <p style="color: #cbd5e1; line-height: 1.6; font-size: 15px;">
            No te preocupes, suele pasar. Hacé clic en el botón de abajo para elegir una nueva contraseña y volver a tu cielo de <strong>MEOWL AURA</strong>.
          </p>

          <div style="text-align: center; margin: 34px 0;">
            <a href="${resetUrl}" style="background: linear-gradient(135deg, #ff5ee0, #00d2ff); color: #0b0d1a; padding: 16px 30px; text-decoration: none; border-radius: 12px; font-weight: 900; font-size: 15px; display: inline-block; text-transform: uppercase; letter-spacing: 0.8px; box-shadow: 0 4px 16px rgba(242, 116, 233, 0.35);">
              Restablecer Contraseña
            </a>
          </div>

          <p style="font-size: 13px; color: #94a3b8; margin-top: 26px; padding-top: 16px; border-top: 1px solid rgba(255, 255, 255, 0.08); text-align: center;">
            Si el botón no funciona, copiá y pegá este enlace en tu navegador:<br />
            <span style="color: #00f5ff; word-break: break-all;">${resetUrl}</span>
          </p>
        </div>

        <p style="font-size: 12px; color: #64748b; text-align: center; margin-top: 24px; margin-bottom: 0;">
          Este enlace expirará en 1 hora. Si no solicitaste este cambio, podés ignorar este correo con tranquilidad.
        </p>
      </div>
    `,
  };

  if (process.env.NODE_ENV === 'test' || process.env.MAIL_DRY_RUN === '1') {
    lastTestMail = {
      to: email,
      username,
      token,
      resetUrl,
      subject: mailOptions.subject,
      from: mailOptions.from,
      html: mailOptions.html,
    };
    return { messageId: 'test-dry-run' };
  }

  return getTransporter().sendMail(mailOptions);
}

async function verifySmtp() {
  return getTransporter().verify();
}

function getLastTestMail() {
  return lastTestMail;
}

function clearLastTestMail() {
  lastTestMail = null;
}

module.exports = {
  sendResetPasswordEmail,
  verifySmtp,
  getLastTestMail,
  clearLastTestMail,
};
