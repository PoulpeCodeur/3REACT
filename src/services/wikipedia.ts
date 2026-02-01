export type WikiSummary = {
  title: string;
  extract: string;
  thumbnail?: string;
  url: string;
  lang: 'fr' | 'en';
};

export async function searchWikipedia(query: string, lang: 'fr' | 'en'): Promise<string | null> {
  if (!query || typeof query !== 'string') return null;
  const url = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&format=json&origin=*`;

  const resp = await fetch(url);
  if (!resp.ok) return null;

  const data = await resp.json();
  if (
    !data ||
    !data.query ||
    !Array.isArray(data.query.search) ||
    data.query.search.length === 0
  ) {
    return null;
  }

  return data.query.search[0].title || null;
}

export async function getWikipediaSummary(
  title: string,
  lang: 'fr' | 'en'
): Promise<WikiSummary | null> {
  if (!title || typeof title !== 'string') return null;
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    title
  )}`;

  const resp = await fetch(url);
  if (!resp.ok) return null;

  const data = await resp.json();

  const summary: WikiSummary = {
    title: data.title,
    extract: data.extract || '',
    thumbnail: data.thumbnail?.source,
    url: data.content_urls?.desktop?.page || `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    lang,
  };

  return summary;
}

export async function getBestWikipediaData(
  title: string,
  author?: string,
  prefer: 'fr' | 'en' = 'fr'
): Promise<WikiSummary | null> {
  if (!title || typeof title !== 'string') return null;

  const query = author ? `${title} ${author}` : title;

  const langs: Array<'fr' | 'en'> = prefer === 'en' ? ['en', 'fr'] : ['fr', 'en'];

  for (const lang of langs) {
    try {
      const foundTitle = await searchWikipedia(query, lang);
      if (foundTitle) {
        const summary = await getWikipediaSummary(foundTitle, lang);
        if (summary) return summary;
      }
    } catch (e) {
      console.error(`wikipedia ${lang} error`, e);
    }
  }

  return null;
}
