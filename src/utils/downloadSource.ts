export async function downloadApkSourceZip(): Promise<void> {
  try {
    const response = await fetch('/downloads/science2-apk-source.zip');
    if (!response.ok) throw new Error('Download failed');
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'science2-apk-source.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    const fallback = document.createElement('a');
    fallback.href = '/downloads/science2-apk-source.zip';
    fallback.download = 'science2-apk-source.zip';
    document.body.appendChild(fallback);
    fallback.click();
    fallback.remove();
  }
}
