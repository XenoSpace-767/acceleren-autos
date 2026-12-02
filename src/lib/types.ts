export type VehicleStatus = "available" | "reserved" | "sold";
export type VehicleCondition = "New" | "Used" | "Approved Used";
export type FuelType = "Petrol" | "Diesel" | "Hybrid" | "Electric";
export type Transmission = "Manual" | "Automatic";
export type BodyType =
  | "SUV"
  | "Hatchback"
  | "Saloon"
  | "Coupe"
  | "Estate"
  | "Convertible"
  | "Pickup";

/**
 * Shape mirrors the future database row so `/lib/mock-vehicles.ts`
 * can be swapped for a Drizzle query without touching the UI.
 */
export interface Vehicle {
  id: string;
  slug: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  price: number;
  mileage: number;
  fuel: FuelType;
  transmission: Transmission;
  bodyType: BodyType;
  color: string;
  condition: VehicleCondition;
  status: VehicleStatus;
  description: string;
  features: string[];
  images: string[];
}