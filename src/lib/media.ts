import haldi from "@/assets/haldi.jpg.asset.json";
import mandap from "@/assets/hero-mandap.jpg.asset.json";
import stage from "@/assets/wedding-stage.jpg.asset.json";

const media: Map<string, string> = new Map([
  ["/images/haldi.jpg", haldi.url],
  ["/images/hero-mandap.jpg", mandap.url],
  ["/images/wedding-stage.jpg", stage.url],
]);

export function imageUrl(src: string): string {
  return media.get(src) ?? src;
}
