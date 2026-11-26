import { getSupabase } from '../supabase';
import { updateRecord } from './supabaseRecords';
import {
  getPrivateFileBlob,
  uploadPrivateFile,
} from './supabaseStorage';

const MAX_PREVIEW_SIZE = 10 * 1024 * 1024;
const MAX_ORIGINAL_SIZE = 50 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 16000;

function createWatermarkedPreview(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      if (
        image.naturalWidth > MAX_IMAGE_DIMENSION
        || image.naturalHeight > MAX_IMAGE_DIMENSION
      ) {
        reject(new Error('Preview image dimensions must be 16,000 pixels or smaller.'));
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('The preview image could not be processed in this browser.'));
        return;
      }

      context.drawImage(image, 0, 0);
      const fontSize = Math.max(22, Math.round(Math.min(canvas.width, canvas.height) * 0.06));
      context.font = `700 ${fontSize}px Arial, sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.lineWidth = Math.max(2, fontSize * 0.08);

      context.save();
      context.translate(canvas.width / 2, canvas.height / 2);
      context.rotate(-Math.PI / 5);
      context.globalAlpha = 0.68;
      context.strokeStyle = 'rgba(0, 0, 0, 0.72)';
      context.fillStyle = 'rgba(255, 255, 255, 0.88)';

      const watermark = 'MUXX DIGITAL  •  PREVIEW';
      const spacing = fontSize * 4.5;
      const diagonal = Math.ceil(Math.hypot(canvas.width, canvas.height) / spacing) + 2;
      for (let row = -diagonal; row <= diagonal; row += 1) {
        for (let column = -diagonal; column <= diagonal; column += 1) {
          const x = column * spacing;
          const y = row * spacing;
          context.strokeText(watermark, x, y);
          context.fillText(watermark, x, y);
        }
      }
      context.restore();

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('The watermarked preview could not be created.'));
          return;
        }
        if (blob.size > MAX_PREVIEW_SIZE) {
          reject(new Error('The watermarked preview must be smaller than 10MB.'));
          return;
        }
        resolve(blob);
      }, 'image/png');
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('The preview image could not be opened.'));
    };
    image.src = objectUrl;
  });
}

export async function saveOrderDeliverables(orderId, previewFile, originalFile) {
  const { data: { user }, error: authError } = await getSupabase().auth.getUser();
  if (authError) throw authError;
  if (!user) throw new Error('Sign in as an admin to upload deliverables.');
  if (!previewFile || !['image/png', 'image/jpeg'].includes(previewFile.type)) {
    throw new Error('Choose a PNG or JPG image for the watermarked preview.');
  }
  if (!originalFile || !['image/png', 'image/jpeg', 'application/pdf'].includes(originalFile.type)) {
    throw new Error('Choose a PNG, JPG, or PDF file for the original design.');
  }
  if (originalFile.size > MAX_ORIGINAL_SIZE) {
    throw new Error('The original design must be smaller than 50MB.');
  }

  const watermarkedPreview = await createWatermarkedPreview(previewFile);
  const previewPath = `package-orders/${orderId}/preview/watermarked.png`;
  const originalPath = `package-orders/${orderId}/original/final`;

  await Promise.all([
    uploadPrivateFile(previewPath, watermarkedPreview, { upsert: true }),
    uploadPrivateFile(originalPath, originalFile, { upsert: true }),
  ]);

  await updateRecord('package_orders', orderId, {
    previewPath,
    originalPath,
    originalFileName: originalFile.name,
    originalContentType: originalFile.type,
    previewApproved: false,
    revisionStatus: 'None',
    previewUploadedAt: new Date().toISOString(),
    status: 'Awaiting Preview Review',
  });
}

export async function getOrderFileBlob(path, contentType, maxSize = MAX_ORIGINAL_SIZE) {
  if (!path) throw new Error('This order file is not available.');
  const blob = await getPrivateFileBlob(path, maxSize);
  return new Blob([blob], { type: contentType || blob.type || 'application/octet-stream' });
}

async function customerOrderAction(orderId, action, payload = {}) {
  const { error } = await getSupabase().rpc('customer_order_action', {
    p_order_id: orderId,
    p_action: action,
    p_payload: payload,
  });
  if (error) throw error;
}

export async function approveOrderPreview(orderId) {
  await customerOrderAction(orderId, 'approve_preview');
}

export async function requestOrderRevision(orderId, message) {
  const revisionRequest = message.trim();
  if (!revisionRequest || revisionRequest.length > 2000) {
    throw new Error('Describe the revision in 1 to 2,000 characters.');
  }
  await customerOrderAction(orderId, 'request_revision', { revisionRequest });
}

export async function submitOrderBalanceSlip(orderId, slipPath) {
  await customerOrderAction(orderId, 'submit_balance_slip', { balanceSlipUrl: slipPath });
}

export async function submitOrderAdvanceSlip(orderId, slipPath) {
  await customerOrderAction(orderId, 'submit_advance_slip', { advanceSlipUrl: slipPath });
}

export async function reviewOrderPayment(orderId, stage, decision) {
  if (!['advance', 'balance'].includes(stage) || !['Verified', 'Rejected'].includes(decision)) {
    throw new Error('Choose a valid payment stage and review decision.');
  }

  const updates = stage === 'advance'
    ? {
      advancePaymentStatus: decision,
      status: decision === 'Verified' ? 'Advance Verified - Awaiting Preview' : 'Advance Payment Rejected',
    }
    : {
      balancePaymentStatus: decision,
      status: decision === 'Verified' ? 'Completed' : 'Balance Payment Rejected',
      ...(decision === 'Verified' ? { completedAt: new Date().toISOString() } : {}),
    };

  await updateRecord('package_orders', orderId, updates);
}

export async function updateOrderRevisionStatus(orderId, revisionStatus) {
  if (!['In Progress', 'Completed'].includes(revisionStatus)) {
    throw new Error('Choose a valid revision status.');
  }

  await updateRecord('package_orders', orderId, {
    revisionStatus,
    status: revisionStatus === 'In Progress' ? 'Revision In Progress' : 'Awaiting Preview Review',
  });
}

export async function releaseOrderOriginalWithOverride(orderId, reason, admin) {
  const normalizedReason = reason.trim();
  if (!normalizedReason || normalizedReason.length > 1000) {
    throw new Error('Enter an override reason between 1 and 1,000 characters.');
  }
  if (!admin?.uid) throw new Error('The admin account could not be identified.');

  const { error } = await getSupabase().rpc('release_order_with_override', {
    p_order_id: orderId,
    p_reason: normalizedReason,
    p_admin_name: admin.name || admin.email || 'Admin',
  });
  if (error) throw error;
}
