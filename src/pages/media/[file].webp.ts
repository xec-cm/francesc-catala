import sharp from 'sharp';
import type { APIRoute } from 'astro';
import { mediaURL, variants } from '../../lib/media';

export function getStaticPaths() {
  return Object.entries(variants).flatMap(([src, widths]) =>
    widths.map(width => ({
      params: { file: mediaURL(src, width).slice('/media/'.length, -'.webp'.length) },
      props: { src, width },
    }))
  );
}

export const GET: APIRoute = async ({ props: { src, width } }) => {
  const bytes = await sharp('public' + src).resize({width}).webp({quality: 84}).toBuffer();
  return new Response(new Uint8Array(bytes), {headers: {'Content-Type': 'image/webp'}});
};
