import type { Credit } from "./species";

export const commons = (by: string, license: string, file: string): Credit => ({
  by,
  license,
  page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`,
});
export const plantPhoto = (file: string, by: string, license: string, name: string) => ({
  src: `/plant-photos/${file}.jpg`,
  ...commons(by, license, name),
});
export const slide = (n: number) => `/mikroskop/s${String(n).padStart(2, "0")}.webp`;
