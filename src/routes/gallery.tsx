import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Root, Portal, Overlay, Content, Title, Description, Close } from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { useData, GALLERY_CATEGORIES } from "@/lib/store";
import { imageUrl } from "@/lib/media";
import { PageBanner, SmartImage } from "@/components/site";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Swami Mangal Dham" },
      {
        name: "description",
        content:
          "Photographs of weddings, engagements, haldi, birthdays, cultural events and venue decoration.",
      },
      { property: "og:title", content: "Gallery | Swami Mangal Dham" },
      {
        property: "og:description",
        content: "Moments of joy, colour and tradition at Swami Mangal Dham.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Gallery,
});

function Gallery() {
  const { gallery } = useData();
  const [cat, setCat] = useState("All");
  const [idx, setIdx] = useState<number | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const cats = [
    "All",
    ...Array.from(new Set([...GALLERY_CATEGORIES, ...gallery.map((g) => g.category)])),
  ];
  const items = useMemo(
    () => (cat === "All" ? gallery : gallery.filter((g) => g.category === cat)),
    [cat, gallery],
  );
  const cur = idx === null ? undefined : items[idx];
  const step = (direction: number): void => {
    if (items.length === 0) {
      return;
    }
    setIdx((index) => (index === null ? null : (index + direction + items.length) % items.length));
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        setIdx((index) =>
          index === null || items.length === 0
            ? null
            : (index + direction + items.length) % items.length,
        );
      }
    };
    if (idx !== null) {
      window.addEventListener("keydown", onKey);
    }
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [idx, items.length]);
  return (
    <>
      <PageBanner
        title="Gallery"
        subtitle="Moments of joy, colour and tradition."
        image="/images/hero-mandap.jpg"
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
        <div
          role="group"
          aria-label="Photo categories"
          className="mb-8 flex flex-wrap justify-center gap-2"
        >
          {cats.map((category) => (
            <Button
              key={category}
              variant={cat === category ? "galleryActive" : "galleryFilter"}
              aria-pressed={cat === category}
              className="h-auto min-h-11 whitespace-normal px-4 py-2"
              onClick={() => {
                setCat(category);
                setIdx(null);
              }}
            >
              {category}
            </Button>
          ))}
        </div>
        {items.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">No photos in this category yet.</p>
        ) : (
          <div className="columns-1 gap-3 sm:columns-2 sm:gap-4 lg:columns-3">
            {items.map((photo, index) => (
              <Button
                key={photo.id}
                variant="galleryPhoto"
                size="photo"
                aria-label={`View ${photo.title}`}
                className="mb-3 break-inside-avoid sm:mb-4"
                onClick={() => {
                  setIdx(index);
                }}
              >
                <SmartImage
                  src={photo.image}
                  alt={photo.title}
                  className={`${index % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/3]"} w-full transition-transform duration-700 group-hover:scale-105`}
                />
                <div className="absolute inset-0 flex items-end justify-between gap-3 bg-linear-to-t from-primary/85 via-transparent p-4 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                  <div className="min-w-0 whitespace-normal">
                    <p className="text-xs text-accent">{photo.category}</p>
                    <p className="font-serif text-xl text-primary-foreground">{photo.title}</p>
                  </div>
                  <ZoomIn className="shrink-0 text-primary-foreground" />
                </div>
              </Button>
            ))}
          </div>
        )}
      </section>
      <Root
        open={cur !== undefined}
        onOpenChange={(open) => {
          if (!open) {
            setIdx(null);
          }
        }}
      >
        <Portal>
          <Overlay className="fixed inset-0 z-[60] bg-foreground/90" />
          <Content
            className="gallery-viewer"
            onTouchStart={(event) => {
              setTouchStart(event.touches[0]?.clientX ?? null);
            }}
            onTouchEnd={(event) => {
              const end = event.changedTouches[0]?.clientX;
              if (touchStart !== null && end !== undefined && Math.abs(touchStart - end) > 50) {
                step(touchStart > end ? 1 : -1);
              }
              setTouchStart(null);
            }}
          >
            <div className="gallery-viewer-top">
              <Description className="text-sm text-background/70">
                {(idx ?? 0) + 1} / {items.length}
              </Description>
              <Close asChild>
                <Button
                  variant="viewer"
                  size="icon"
                  className="h-11 w-11"
                  aria-label="Close image viewer"
                >
                  <X />
                </Button>
              </Close>
            </div>
            {cur !== undefined && (
              <figure className="gallery-viewer-figure">
                <img src={imageUrl(cur.image)} alt={cur.title} className="gallery-viewer-image" />
                <figcaption>
                  <Title className="mt-3 text-center font-serif text-2xl text-background">
                    {cur.title}
                  </Title>
                </figcaption>
              </figure>
            )}
            <div className="gallery-viewer-controls">
              <Button
                variant="viewer"
                size="icon"
                className="h-12 w-12"
                aria-label="Previous image"
                disabled={items.length < 2}
                onClick={() => {
                  step(-1);
                }}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="viewer"
                size="icon"
                className="h-12 w-12"
                aria-label="Next image"
                disabled={items.length < 2}
                onClick={() => {
                  step(1);
                }}
              >
                <ChevronRight />
              </Button>
            </div>
          </Content>
        </Portal>
      </Root>
    </>
  );
}
