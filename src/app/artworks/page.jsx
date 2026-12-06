import ArtworkPageComponent from "@/modules/site/pages/artworks/ArtworkPageComponent";
import RevealList from "@/modules/site/components/animations/SiteRevealList";
import { getCollection } from "@/app/api/_lib/mongo";

/**
 * /artworks - a Server Component on purpose.
 *
 * This list used to ship an empty shell and fetch three collections in the
 * browser: the raw HTML contained none of the works, so crawlers and slow
 * phones saw a loading animation. The rows are now read here and handed to the
 * client component as initial data; the component keeps its interactions
 * (hover video, enquire popup, reveal animation) but never has to wait for the
 * first request.
 *
 * A failed read degrades to the old behaviour instead of breaking the page.
 */
// The gallery is CMS-driven: a work added in /manager must appear on the next
// request, so this page reads per request instead of being frozen at build time.
export const dynamic = "force-dynamic";

const plain = (doc) => {
  const { _id, ...rest } = doc || {};
  return { ...rest, id: _id ? String(_id) : undefined };
};

// Only the fields a card renders are shipped. The rows are embedded in the RSC
// payload for hydration, so sending whole documents turned a 11 KB shell into a
// 128 KB page; projecting keeps the content and drops the rest.
const FIELDS = {
  Artwork: { title: 1, year: 1, artist: 1, medium: 1, size: 1, language: 1, order: 1, cover_img_url: 1, cover_image_url: 1, cover_video_url: 1 },
  About: { artist: 1, caption: 1, introductions: 1, portrait_image_url: 1, portrait_video_url: 1, language: 1 },
  Image: { img_url: 1, tag_en: 1, tag_cn: 1 },
};

async function readAll(name) {
  try {
    const collection = await getCollection(name);
    const rows = await collection.find({}, { projection: FIELDS[name] || {} }).toArray();
    return rows.map(plain);
  } catch {
    return null;
  }
}

export default async function ArtworksRoute() {
  const [works, abouts, images] = await Promise.all([
    readAll("Artwork"),
    readAll("About"),
    readAll("Image"),
  ]);
  return (
    <RevealList selector='a[href^="/artworks/"]'>
      <ArtworkPageComponent
        initialWorks={works}
        initialAbouts={abouts}
        initialImages={images}
      />
    </RevealList>
  );
}
