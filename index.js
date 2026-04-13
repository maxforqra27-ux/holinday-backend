const express    = require('express');
const cors       = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());
app.use(cors({ origin: '*' }));

// Ces infos restent sur le serveur, jamais dans l'app
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,   // ton@gmail.com  (variable Render)
    pass: process.env.MAIL_PASS,   // mot de passe d'application Gmail (variable Render)
  }
});

app.post('/send-reset-code', async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) return res.status(400).json({ error: 'Paramètres manquants' });
  try {
    await transporter.sendMail({
      from: '"Hol In Day" <' + process.env.MAIL_USER + '>',
      to: email,
      subject: 'Réinitialisation de votre mot de passe',
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;border-radius:12px;border:1px solid #eee">
          <h2 style="color:#e8160c">Hol In Day</h2>
          <p>Voici votre code de réinitialisation de mot de passe :</p>
          <div style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#333;text-align:center;padding:24px;background:#f5f5f5;border-radius:8px;margin:24px 0">
            ${code}
          </div>
          <p style="color:#888;font-size:13px">Ce code expire dans <strong>15 minutes</strong>.</p>
          <p style="color:#888;font-size:13px">Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
        </div>
      `,
    });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log('Hol In Day backend démarré sur le port ' + (process.env.PORT || 3000));
});
