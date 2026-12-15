export interface Product {
  id: number;
  name: string;
  brand: string;
  priceINR: number;
  ram: string | null;
  storage: string | null;
  processor: string | null;
  display: string | null;
  camera: string | null;
  battery: string | null;
  charging: string | null;
  sourceUrl: string | null;
}