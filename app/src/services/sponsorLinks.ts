// Modifikasi pribadi (GPL-3.0): tautan sponsor dinetralkan.
// Tidak ada URL iklan yang dibuka dari build ini; verifikasi pembayaran
// lisensi pendukung di server tidak diubah.

type SponsorPlacement =
  | 'first_ad_gateway'
  | 'android_banner'
  | 'desktop_banner_fallback';

export async function openSponsorDestination(_destination: string): Promise<boolean> {
  return false;
}

export async function openSponsorLink(_placement: SponsorPlacement): Promise<boolean> {
  return false;
}
