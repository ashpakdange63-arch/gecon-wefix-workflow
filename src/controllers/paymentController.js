const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

let Razorpay;
try {
  Razorpay = require('razorpay');
} catch (e) {
  // Loaded on demand
}

function loadEnvVariables() {
  const envPath = path.join(__dirname, '../../.env');
  const envVars = {};
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      content.split(/\r?\n/).forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const idx = trimmed.indexOf('=');
          if (idx !== -1) {
            const key = trimmed.slice(0, idx).trim();
            const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
            envVars[key] = val;
          }
        }
      });
    } catch (e) {}
  }
  return envVars;
}

function getRazorpayInstance() {
  if (!Razorpay) {
    Razorpay = require('razorpay');
  }
  const envVars = loadEnvVariables();
  const key_id = process.env.RAZORPAY_KEY_ID || envVars.RAZORPAY_KEY_ID || '';
  const key_secret = process.env.RAZORPAY_KEY_SECRET || envVars.RAZORPAY_KEY_SECRET || '';

  return {
    instance: new Razorpay({ key_id, key_secret }),
    key_id,
    key_secret
  };
}

// @desc    Create Razorpay Order
// @route   POST /api/create-order
// @access  Public
exports.createOrder = async (req, res) => {
  try {
    const data = req.body;
    const amount = Number(data.amount);
    const currency = data.currency || 'INR';
    const receipt = data.receipt;
    const notes = data.notes;

    if (isNaN(amount) || amount < 100) {
      return res.status(400).json({ error: 'Invalid amount. Minimum amount is 100 paise (₹1).' });
    }

    let rzp;
    try {
      rzp = getRazorpayInstance();
    } catch (authErr) {
      return res.status(401).json({ error: 'Razorpay authentication failed: missing credentials' });
    }

    const cleanReceipt = String(receipt || `rcpt_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || `rcpt_${Date.now()}`;
    const cleanNotes = {};
    if (typeof notes === 'object' && notes !== null) {
      Object.keys(notes).slice(0, 15).forEach(k => {
        const cleanKey = String(k).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 30);
        const cleanVal = String(notes[k]).replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 250);
        if (cleanKey && cleanVal) {
          cleanNotes[cleanKey] = cleanVal;
        }
      });
    }

    const options = {
      amount: Math.round(amount),
      currency,
      receipt: cleanReceipt,
      notes: cleanNotes
    };

    const order = await rzp.instance.orders.create(options);
    console.log(`\n💳 [Razorpay API] Created Order: ${order.id} | Amount: ${order.amount} paise (${order.currency})`);

    res.status(200).json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: rzp.key_id
    });
  } catch (err) {
    console.error('❌ [Razorpay API Error create-order]:', err);
    res.status(err.statusCode || 500).json({ error: err.error?.description || err.message || 'Internal Server Error' });
  }
};

// @desc    Verify Razorpay Payment Signature
// @route   POST /api/verify-payment
// @access  Public
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        error: 'Missing required payment verification parameters (order_id, payment_id, or signature).'
      });
    }

    let rzp;
    try {
      rzp = getRazorpayInstance();
    } catch (authErr) {
      return res.status(401).json({ success: false, error: 'Razorpay authentication failed' });
    }

    // HMAC-SHA256 signature verification
    const text = razorpay_order_id + '|' + razorpay_payment_id;
    const generatedSignature = crypto
      .createHmac('sha256', rzp.key_secret)
      .update(text)
      .digest('hex');

    if (generatedSignature === razorpay_signature) {
      console.log(`\n✅ [Razorpay Verified] Order: ${razorpay_order_id} | Payment: ${razorpay_payment_id} | Signature Verified!`);
      res.status(200).json({
        success: true,
        message: 'Payment verified successfully',
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id
      });
    } else {
      console.warn(`\n⚠️ [Razorpay Verification Failed] Signature mismatch for Order: ${razorpay_order_id}`);
      res.status(400).json({
        success: false,
        error: 'Signature verification failed. Potential tampering detected.'
      });
    }
  } catch (err) {
    console.error('❌ [Razorpay API Error verify-payment]:', err);
    res.status(500).json({ success: false, error: err.message || 'Internal Server Error' });
  }
};
