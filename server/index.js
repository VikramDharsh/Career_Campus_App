const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const nodemailer = require('nodemailer');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CONTACT_TO = 'careercampus.tech1@gmail.com';

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'CareerCampus API is running' });
});

app.post('/api/contact', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      course,
      message,
    } = req.body || {};

    if (!firstName || !email || !phone || !course || !message) {
      return res.status(400).json({ ok: false, message: 'Missing required fields' });
    }

    const hasSmtp =
      process.env.SMTP_HOST &&
      process.env.SMTP_PORT &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS;

    if (!hasSmtp) {
      return res.status(500).json({
        ok: false,
        message:
          'SMTP is not configured. Add SMTP credentials in .env to deliver enquiry emails.',
      });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"CareerCampus Web" <${process.env.SMTP_USER}>`,
      to: CONTACT_TO,
      subject: `New Enquiry: ${course}`,
      replyTo: email,
      text: [
        `Name: ${firstName} ${lastName || ''}`.trim(),
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Course: ${course}`,
        `Message: ${message}`,
      ].join('\n'),
      html: `
        <h2>New CareerCampus Enquiry</h2>
        <p><b>Name:</b> ${firstName} ${lastName || ''}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Phone:</b> ${phone}</p>
        <p><b>Course:</b> ${course}</p>
        <p><b>Message:</b> ${message}</p>
      `,
    });

    return res.json({ ok: true, message: 'Enquiry sent to careercampus.tech1@gmail.com' });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: 'Failed to process enquiry',
      error: error.message,
    });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`CareerCampus backend running on http://localhost:${PORT}`);
});
