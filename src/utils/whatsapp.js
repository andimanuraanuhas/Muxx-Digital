export const DEFAULT_BUSINESS_WHATSAPP = {
  businessName: 'Muxx Digital',
  phone: '94772964020',
  displayPhone: '+94 77 296 4020',
};

/**
 * Normalize a phone number for wa.me links.
 * Converts Sri Lankan local format (0771234567 -> 94771234567)
 * and strips spaces, dashes, parentheses, and leading '+'.
 */
export function formatWhatsAppNumber(rawPhone) {
  if (!rawPhone) return '';
  let digits = String(rawPhone).replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) {
    digits = digits.slice(1);
  } else if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 10) {
    digits = `94${digits.slice(1)}`;
  } else if (digits.length === 9 && digits.startsWith('7')) {
    digits = `94${digits}`;
  }
  return digits.replace(/\D/g, '');
}

export function buildWhatsAppUrl(phone, message = '') {
  const formatted = formatWhatsAppNumber(phone);
  if (!formatted) return '';
  const base = `https://wa.me/${formatted}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const WHATSAPP_TEMPLATES = [
  {
    id: 'welcome',
    label: 'Welcome & Onboarding',
    body: `Hi {{name}}, welcome to Muxx Digital! 👋\n\nThank you for connecting with us. Let us know if you have any questions or requirements for your project — we're here to help!`,
  },
  {
    id: 'advance_approved',
    label: 'Advance Approved',
    body: `Hi {{name}}, great news! ✅\n\nWe have verified your advance payment for *{{package}}* (Order #{{orderId}}). Our team has started working on your project and we'll keep you updated here and on your Client Dashboard.`,
  },
  {
    id: 'balance_reminder',
    label: 'Balance Reminder',
    body: `Hi {{name}}, friendly reminder regarding your *{{package}}* order (#{{orderId}}).\n\nYour remaining balance is *{{balance}}*. Once settled, you can upload the slip in your Client Dashboard or send it right here so we can finalize delivery!`,
  },
  {
    id: 'preview_ready',
    label: 'Preview / Draft Ready',
    body: `Hi {{name}}, your preview for *{{package}}* is ready for review! 🎨\n\nPlease check your Client Dashboard or reply here with any feedback or revisions you'd like us to make.`,
  },
  {
    id: 'revision_done',
    label: 'Revision Completed',
    body: `Hi {{name}}, we've completed your requested revisions for *{{package}}* (#{{orderId}}). ✨\n\nTake a look and let us know if everything looks good to go!`,
  },
  {
    id: 'completed',
    label: 'Order Completed',
    body: `Hi {{name}}, your order *{{package}}* (#{{orderId}}) is now complete! 🚀\n\nAll final deliverables are ready. Thank you for choosing Muxx Digital — we'd love to work with you again!`,
  },
];

export function fillWhatsAppTemplate(templateBody, context = {}) {
  const name = context.name || 'there';
  const pkg = context.packageName || 'your project';
  const orderId = context.orderId || 'MUXX';
  const balance = context.balance || 'the remaining balance';

  return templateBody
    .replaceAll('{{name}}', name)
    .replaceAll('{{package}}', pkg)
    .replaceAll('{{orderId}}', orderId)
    .replaceAll('{{balance}}', balance);
}
