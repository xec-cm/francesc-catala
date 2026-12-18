// Originals remain at their public URLs for existing links and social cards.
export const variants = {
  '/images/hero/hero.svg': [360, 540, 840],
  '/images/projects/methylvcf.png': [144, 288],
  '/images/projects/covidtag.png': [420, 840],
  '/images/blog/microbiome-beer.png': [420, 800, 1400],
  '/images/blog/ai-differential-abundance.png': [420, 800, 1195],
  '/images/blog/beaut-paper.jpg': [420, 800, 914],
  '/images/blog/protein-pockets.png': [420, 800, 1440],
} as Record<string, number[]>;

export function mediaURL(src: string, width: number) {
  return '/media/' + src.split('/').pop()!.split('.')[0] + '-' + width + '.webp';
}
export function sources(src: string) {
  const widths = variants[src];
  if (!widths) return { src };
  return {
    src: mediaURL(src, widths[0]),
    srcset: widths.map(w => `${mediaURL(src, w)} ${w}w`).join(', '),
  };
}
