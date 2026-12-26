const path = require('path');

// Load .env from server/.env then repo root .env (if present).
function loadEnv() {
  try {
    // eslint-disable-next-line global-require
    const dotenv = require('dotenv');
    const serverEnv = path.join(__dirname, '.env');
    const rootEnv = path.join(__dirname, '..', '.env');
    dotenv.config({ path: serverEnv });
    dotenv.config({ path: rootEnv });
  } catch {
    // dotenv may not be installed in some environments; env vars still work.
  }
}

loadEnv();

const num = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const config = {
  port: num(process.env.PORT, 3001),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  serverPublicUrl: process.env.SERVER_PUBLIC_URL || 'http://localhost:3001',
  clientPublicUrl: process.env.CLIENT_PUBLIC_URL || 'http://localhost:5173',
  paymentAmount: num(process.env.PAYMENT_AMOUNT, 150),

  manual: {
    esewaNumber: process.env.ESEWA_NUMBER || '',
    khaltiNumber: process.env.KHALTI_NUMBER || '',
    qrPath: process.env.PAYMENT_QR_PATH || '',
  },

  esewa: {
    mode: process.env.ESEWA_MODE || 'sandbox',
    productCode: process.env.ESEWA_PRODUCT_CODE || 'EPAYTEST',
    secretKey: process.env.ESEWA_SECRET_KEY || '',
    formUrl:
      process.env.ESEWA_FORM_URL ||
      'https://rc-epay.esewa.com.np/api/epay/main/v2/form',
    statusUrl:
      process.env.ESEWA_STATUS_URL ||
      'https://rc.esewa.com.np/api/epay/transaction/status/',
  },

  khalti: {
    mode: process.env.KHALTI_MODE || 'sandbox',
    secretKey: process.env.KHALTI_SECRET_KEY || '',
    baseUrl: process.env.KHALTI_BASE_URL || 'https://dev.khalti.com/api/v2',
    websiteUrl: process.env.KHALTI_WEBSITE_URL || 'http://localhost:5173',
    returnUrl:
      process.env.KHALTI_RETURN_URL ||
      'http://localhost:5173/download?gateway=khalti',
  },
};

module.exports = config;
