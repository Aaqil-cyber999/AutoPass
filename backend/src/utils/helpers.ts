import { getSupabase } from '../db/client.js';

export function generatePublicId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function isPublicIdUnique(publicId: string): Promise<boolean> {
  const supabase = getSupabase();
  const { data } = await supabase.from('vehicles').select('id').eq('public_id', publicId).single();
  return !data;
}

export async function generateUniquePublicId(): Promise<string> {
  let publicId = generatePublicId();
  let attempts = 0;
  while (!(await isPublicIdUnique(publicId)) && attempts < 10) {
    publicId = generatePublicId();
    attempts++;
  }
  return publicId;
}

// Tag public ids share the same namespace as vehicle public ids (a scanned id must
// resolve unambiguously to exactly one of them), so uniqueness must be checked on both.
export async function isQrTagPublicIdUnique(publicId: string): Promise<boolean> {
  const supabase = getSupabase();
  const [{ data: tag }, { data: vehicle }] = await Promise.all([
    supabase.from('qr_tags').select('id').eq('public_id', publicId).single(),
    supabase.from('vehicles').select('id').eq('public_id', publicId).single(),
  ]);
  return !tag && !vehicle;
}

export async function generateUniqueQrTagPublicId(): Promise<string> {
  let publicId = generatePublicId();
  let attempts = 0;
  while (!(await isQrTagPublicIdUnique(publicId)) && attempts < 10) {
    publicId = generatePublicId();
    attempts++;
  }
  return publicId;
}

export async function createAuditLog(
  userId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  details?: Record<string, unknown>
) {
  const supabase = getSupabase();
  await supabase.from('audit_logs').insert({
    user_id: userId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
  });
}
