/**
 * Google Drive Upload Helper
 * Sends client bank slip + order metadata to your Google Apps Script Webhook.
 * It creates the file directly inside your specified Google Drive folder.
 */
export async function uploadSlipToGoogleDrive(orderData) {
  const webhookUrl = import.meta.env.VITE_GOOGLE_DRIVE_WEBHOOK_URL;
  if (!webhookUrl) {
    // If webhook URL not configured yet, skip gracefully
    return null;
  }

  try {
    const payload = {
      clientName: orderData.clientName || 'Unknown Client',
      phone: orderData.phone || '',
      email: orderData.email || '',
      packageName: orderData.packageName || 'Service Order',
      amount: orderData.amount || 0,
      currency: orderData.currency || 'LKR',
      date: new Date().toISOString(),
      slipBase64: orderData.slipUrl // data:image/...;base64,...
    };

    // Google Apps Script requires text/plain or multipart to avoid strict preflight CORS
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors', // standard for Google Apps Script Webhooks
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    return true;
  } catch (err) {
    console.warn('Google Drive slip upload error (handled):', err.message);
    return false;
  }
}
