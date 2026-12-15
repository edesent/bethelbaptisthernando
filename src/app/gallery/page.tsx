import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = {
  title: "Baptism Gallery",
  description: "Photos from a special baptism service at Bethel Baptist Church in Hernando, Florida.",
};

const baptismPhotos = [
  { src: "/gallery/baptism-img_9269.jpeg", alt: "A baptism taking place at Bethel Baptist Church" },
  { src: "/gallery/baptism-img_9268.jpeg", alt: "A baptism service at Bethel Baptist Church" },
  { src: "/gallery/baptism-img_9267.jpeg", alt: "A church member being baptized" },
  { src: "/gallery/baptism-img_9266.jpeg", alt: "A baptism at the church baptistry" },
  { src: "/gallery/baptism-img_9265.jpeg", alt: "A church member being baptized" },
  { src: "/gallery/baptism-img_9264.jpeg", alt: "A baptism service surrounded by church family" },
  { src: "/gallery/baptism-img_9263.jpeg", alt: "A baptism service at Bethel Baptist Church" },
  { src: "/gallery/baptism-img_9262.jpeg", alt: "A baptism taking place at Bethel Baptist Church" },
];

export default function GalleryPage() {
  return (
    <>
      <PageHead
        eyebrow="Celebrating new life in Christ"
        title={<>Baptism <span className="script text-gold-light">Gallery.</span></>}
        lede="A special evening celebrating these public professions of faith. We thank the Lord for each one who followed Him in baptism."
      />
      <section className="bg-paper">
        <div className="wrap py-14 md:py-20">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {baptismPhotos.map((photo, index) => (
              <figure key={photo.src} className="overflow-hidden rounded-2xl bg-white shadow-md" data-reveal>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={1600}
                  height={1200}
                  priority={index < 2}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/3] w-full object-cover"
                />
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}