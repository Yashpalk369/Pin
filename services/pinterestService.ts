export type ResolveResponse = { url: string; candidates?: { url: string; source?: string }[] };

export async function resolvePinToVideo(pinUrl: string): Promise<ResolveResponse> {
  const res = await fetch(`/api/pinterest/resolve?url=${encodeURIComponent(pinUrl)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Failed to resolve pin (${res.status})`);
  }
  return res.json();
}

export async function downloadVideo(videoUrl: string): Promise<void> {
  // Navigate browser to download endpoint to trigger save dialog
  const a = document.createElement('a');
  a.href = `/api/pinterest/download?url=${encodeURIComponent(videoUrl)}`;
  a.download = '';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
