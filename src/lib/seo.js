// Search-engine details for every article: who wrote it, when, where it lives.
// One place, so each article template passes the same structured data.

export const SITE = 'https://hardeepanand.com';

export const AUTHOR = {
  '@type': 'Person',
  '@id': `${SITE}/about/#hardeep-anand`,
  name: 'Hardeep Anand',
  url: `${SITE}/about/`,
  image: `${SITE}/portrait.jpg`,
  sameAs: ['https://www.linkedin.com/in/hardeepanand/', 'https://www.instagram.com/onewater.ai/'],
};

const PUBLICATION = {
  '@type': 'Organization',
  '@id': `${SITE}/#the-systems-lens`,
  name: 'The Systems Lens',
  url: `${SITE}/`,
};

// "Simi Anand" or "Simi Anand, Another Name" or "A and B" in an article's frontmatter.
export function parseNames(value = '') {
  return String(value).split(/,|\band\b|&/).map((name) => name.trim()).filter(Boolean);
}

export function bylineNames(coauthors = '') {
  const names = ['Hardeep Anand', ...parseNames(coauthors)];
  if (names.length === 1) return names[0];
  if (names.length === 2) return names.join(' and ');
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

const isoDate = (date) => (/^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date : undefined);
const clip = (text, max) => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

export function articleSchema({ title, description = '', path, date = '', words = 0, image = `${SITE}/og/og-default.png`, coauthors = '', section = 'The Systems Lens' }) {
  const url = `${SITE}/${String(path).replace(/^\/|\/$/g, '')}/`;
  const published = isoDate(date);
  const authors = [AUTHOR, ...parseNames(coauthors).map((name) => ({ '@type': 'Person', name }))];
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: clip(title, 110),
    ...(description ? { description } : {}),
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    ...(published ? { datePublished: published, dateModified: published } : {}),
    author: authors.length === 1 ? authors[0] : authors,
    publisher: PUBLICATION,
    image: [image],
    inLanguage: 'en',
    articleSection: section,
    ...(words ? { wordCount: words } : {}),
    isPartOf: { '@type': 'WebSite', name: 'The Systems Lens', url: `${SITE}/` },
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Writing', item: `${SITE}/writing/` },
      { '@type': 'ListItem', position: 3, name: title, item: url },
    ],
  };
  return [article, breadcrumbs];
}
