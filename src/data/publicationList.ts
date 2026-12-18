import records from './publications.json';

const labels: Record<string, string> = {
  article: 'Journal article',
  preprint: 'Preprint',
  commentary: 'News & Views',
  chapter: 'Book chapter',
};

// Keep the carousel and bibliography in sync when importing new records.
const ids = new Set<string>();
const dois = new Set<string>();
for (const { id, doi, correctionDoi } of records) {
  if (ids.has(id)) throw new Error(`Duplicate publication id: ${id}`);
  ids.add(id);
  for (const value of correctionDoi ? [doi, correctionDoi] : [doi]) {
    if (!/^10\.\d{4,9}\/\S+$/.test(value) || dois.has(value.toLowerCase())) {
      throw new Error(`Invalid or duplicate DOI: ${value}`);
    }
    dois.add(value.toLowerCase());
  }
}

// Recent records use "Surname, Given name" and earlier ones use "Initials Surname".
export const publications = records.map((record) => ({
  ...record,
  authors: record.authors.map((name) => name.replace(/^([^,]+), (.+)$/, '$2 $1')),
  label: labels[record.entryType],
  url: `https://doi.org/${record.doi}`,
}));
