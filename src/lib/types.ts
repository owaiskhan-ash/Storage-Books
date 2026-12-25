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

export type Releases = { website: number; complete: number; github?: number };
