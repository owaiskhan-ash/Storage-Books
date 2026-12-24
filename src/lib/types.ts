export type Batch = "night" | "day";
export type Sky = "dusk" | Batch;
export type Book = {
  id: string;
  batch: Batch;
  file: string;
  title: string;
  bytes: number;
  color: string;
};
export const coverUrl = (b: Book) => `/library/covers/${b.id}.webp`;
export const thumbUrl = (b: Book) => `/library/thumbs/${b.id}.webp`;
export const originalUrl = (b: Book) => `/library/${b.batch}/${encodeURIComponent(b.file)}`;
