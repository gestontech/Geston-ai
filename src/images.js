// Simple image lookup using Wikimedia Commons.
export async function findCommonsImage(query) {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.search = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: `${query} filetype:bitmap`,
    gsrlimit: '5',
    gsrnamespace: '6',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '1000',
    format: 'json',
    origin: '*'
  }).toString();

  const response = await fetch(url, {
    headers: { 'User-Agent': 'GESTONAssistant/0.1 (image search bot)' }
  });
  if (!response.ok) throw new Error(`Image search HTTP ${response.status}`);
  const data = await response.json();
  const pages = Object.values(data?.query?.pages || {});
  const page = pages.find(p => p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url);
  if (!page) return null;
  const info = page.imageinfo[0];
  const metadata = info.extmetadata || {};
  return {
    url: info.thumburl || info.url,
    title: page.title?.replace(/^File:/, '') || 'Image',
    source: info.descriptionurl || '',
    license: metadata.LicenseShortName?.value || 'Check source licensing'
  };
}
