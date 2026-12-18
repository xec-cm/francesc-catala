import { getCollection } from 'astro:content';

export async function publishedPosts() {
  const posts = await getCollection('blog', ({data}) => !data.draft);
  return posts.sort((a,b) => b.data.date.localeCompare(a.data.date));
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'UTC'}).format(new Date(date));
}

export function topic(tag: string) {
  return tag.replaceAll('-', ' ').replace(/^./, c => c.toUpperCase());
}
