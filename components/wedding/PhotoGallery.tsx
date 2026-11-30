import Image from "next/image";

export type GalleryPhoto = {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
};

export function PhotoGallery({ photos }: Readonly<{ photos: GalleryPhoto[] }>) {
  return (
    <div className="wedding-gallery">
      {photos.map((photo, index) => (
        <figure className="wedding-gallery-item" key={photo.src}>
          <div className="wedding-gallery-image">
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw" />
          </div>
          {photo.caption && <figcaption>{photo.caption}</figcaption>}
          <span className="gallery-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        </figure>
      ))}
    </div>
  );
}
