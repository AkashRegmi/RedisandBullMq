import nodemailer from 'nodemailer';

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  SMTP_FROM_NAME,
  SMTP_FROM_EMAIL,
  NODE_ENV,
} = process.env;

if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
  throw new Error('Missing SMTP configuration');
}

export const emailTransporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: Number(SMTP_PORT),
  secure: Number(SMTP_PORT) === 465,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

export const defaultFrom = {
  name: SMTP_FROM_NAME || 'My App',
  address: SMTP_FROM_EMAIL || SMTP_USER,
};

export const verifyEmailConnection = async (): Promise<void> => {
  try {
    await emailTransporter.verify();
    console.log('Email service connected successfully');
  } catch (error) {
    console.error('Email service connection failed');

    if (NODE_ENV === 'production') {
      // don’t crash prod, just log
      console.error(error);
    } else {
      // fail fast in dev
      throw error;
    }
  }
};
