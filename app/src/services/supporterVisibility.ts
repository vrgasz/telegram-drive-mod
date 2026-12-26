export const SPONSOR_AD_INTERVAL_MS = 15 * 60 * 1_000;
export const SUPPORTER_VALUE_MOMENT_EVENT = 'telegram-drive-supporter-value-moment';

type SupporterValueMoment = 'upload_completed' | 'download_completed';
export type SupporterPromptTrigger = 'weekly' | 'ad_dismissed' | SupporterValueMoment;

interface SupporterVisibilityStatus {
  state: string;
  ad_free: boolean;
  recovery_code_saved?: boolean;
  checkout_pending?: boolean;
}

// Modifikasi pribadi (GPL-3.0): sponsor/iklan tidak pernah ditampilkan.
// Verifikasi pembayaran/lisensi pendukung di server tidak diubah.
export function shouldShowSponsorContent(_status: SupporterVisibilityStatus): boolean {
  return false;
}

export function sponsorAdCooldownRemaining(
  dismissedAt: number | null,
  now = Date.now(),
): number {
  if (dismissedAt === null || !Number.isFinite(dismissedAt) || dismissedAt <= 0) return 0;
  const elapsed = now - dismissedAt;
  if (elapsed < 0) return 0;
  return Math.max(0, SPONSOR_AD_INTERVAL_MS - elapsed);
}

export function shouldOfferNewSupporterPurchase(_status: SupporterVisibilityStatus): boolean {
  return false;
}

export function announceSupporterValueMoment(moment: SupporterValueMoment): void {
  window.dispatchEvent(new CustomEvent(SUPPORTER_VALUE_MOMENT_EVENT, { detail: { moment } }));
}


export function shouldShowSupporterPrompt(
  _status: SupporterVisibilityStatus,
  _lastShownAt: number,
  _now = Date.now(),
): boolean {
  return false;
}
