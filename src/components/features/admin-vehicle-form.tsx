"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Loader2 } from "lucide-react";
import type {
  BodyType,
  FuelType,
  Transmission,
  Vehicle,
  VehicleCondition,
  VehicleStatus,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { createVehicleAction, updateVehicleAction } from "@/lib/admin-actions";

const schema = z.object({
  make: z.string().trim().min(2, "Make is required (e.g. Porsche)"),
  model: z.string().trim().min(1, "Model is required (e.g. 911)"),
  trim: z.string().trim().min(1, "Trim is required (e.g. Carrera S PDK)"),
  year: z.number({ message: "Enter a valid year" }).int().min(1990).max(2027),
  price: z.number({ message: "Enter a valid price" }).min(1000, "Price must be at least £1,000"),
  mileage: z.number({ message: "Enter a valid mileage" }).min(0, "Mileage cannot be negative"),
  fuel: z.enum(["Petrol", "Diesel", "Hybrid", "Electric"]),
  transmission: z.enum(["Manual", "Automatic"]),
  bodyType: z.enum([
    "SUV",
    "Hatchback",
    "Saloon",
    "Coupe",
    "Estate",
    "Convertible",
    "Pickup",
  ]),
  color: z.string().trim().min(2, "Exterior colour is required"),
  condition: z.enum(["New", "Used", "Approved Used"]),
  status: z.enum(["available", "reserved", "sold"]),
  vin: z.string().optional(),
  description: z.string().trim().min(20, "Add a comprehensive vehicle description (20+ chars)"),
  featuresInput: z.string().trim().min(5, "Add features separated by commas or lines"),
  imageUrlsInput: z.string().trim().min(5, "Add at least one image URL (one per line)"),
});

type VehicleFormValues = z.infer<typeof schema>;

interface AdminVehicleFormProps {
  initialVehicle?: Vehicle & { vin?: string | null };
}

export function AdminVehicleForm({ initialVehicle }: AdminVehicleFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const isEditing = Boolean(initialVehicle);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VehicleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialVehicle
      ? {
          make: initialVehicle.make,
          model: initialVehicle.model,
          trim: initialVehicle.trim,
          year: initialVehicle.year,
          price: initialVehicle.price,
          mileage: initialVehicle.mileage,
          fuel: initialVehicle.fuel,
          transmission: initialVehicle.transmission,
          bodyType: initialVehicle.bodyType,
          color: initialVehicle.color,
          condition: initialVehicle.condition,
          status: initialVehicle.status,
          vin: initialVehicle.vin ?? "",
          description: initialVehicle.description,
          featuresInput: initialVehicle.features.join(", "),
          imageUrlsInput: initialVehicle.images.join("\n"),
        }
      : {
          make: "",
          model: "",
          trim: "",
          year: 2023,
          price: 35000,
          mileage: 12000,
          fuel: "Petrol",
          transmission: "Automatic",
          bodyType: "Coupe",
          color: "Black",
          condition: "Approved Used",
          status: "available",
          vin: "",
          description: "",
          featuresInput:
            "Sport Chrono, Leather Seats, LED Headlights, Reversing Camera, Apple CarPlay",
          imageUrlsInput:
            "https://images.pexels.com/photos/38160273/pexels-photo-38160273.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
        },
  });

  const onSubmit = async (values: VehicleFormValues) => {
    setError(null);
    try {
      const features = values.featuresInput
        .split(/[\n,]+/)
        .map((f) => f.trim())
        .filter(Boolean);

      const imageUrls = values.imageUrlsInput
        .split(/\n+/)
        .map((u) => u.trim())
        .filter((u) => u.startsWith("http") || u.startsWith("/"));

      const payload = {
        make: values.make,
        model: values.model,
        trim: values.trim,
        year: values.year,
        price: values.price,
        mileage: values.mileage,
        fuel: values.fuel as FuelType,
        transmission: values.transmission as Transmission,
        bodyType: values.bodyType as BodyType,
        color: values.color,
        condition: values.condition as VehicleCondition,
        status: values.status as VehicleStatus,
        vin: values.vin,
        description: values.description,
        features,
        imageUrls,
      };

      const res = initialVehicle
        ? await updateVehicleAction(initialVehicle.id, payload)
        : await createVehicleAction(payload);

      if (res.ok) {
        router.push("/admin/vehicles");
        router.refresh();
      } else {
        setError(
          res.error ||
            (isEditing ? "Failed to update vehicle." : "Failed to create vehicle."),
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-8 rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8"
    >
      {error && (
        <p className="rounded-lg bg-danger-surface p-4 text-sm text-danger">
          {error}
        </p>
      )}

      {/* Basic Vehicle Info */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-foreground">
          Core Vehicle Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="make">Make *</Label>
            <Input id="make" placeholder="Porsche, BMW, Audi..." {...register("make")} />
            {errors.make && <p className="mt-1 text-xs text-danger">{errors.make.message}</p>}
          </div>
          <div>
            <Label htmlFor="model">Model *</Label>
            <Input id="model" placeholder="911, M4, Golf..." {...register("model")} />
            {errors.model && <p className="mt-1 text-xs text-danger">{errors.model.message}</p>}
          </div>
          <div>
            <Label htmlFor="trim">Trim Specification *</Label>
            <Input id="trim" placeholder="Carrera S PDK, Competition..." {...register("trim")} />
            {errors.trim && <p className="mt-1 text-xs text-danger">{errors.trim.message}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="year">Year *</Label>
            <Input id="year" type="number" {...register("year", { valueAsNumber: true })} />
            {errors.year && <p className="mt-1 text-xs text-danger">{errors.year.message}</p>}
          </div>
          <div>
            <Label htmlFor="price">Price (£) *</Label>
            <Input id="price" type="number" {...register("price", { valueAsNumber: true })} />
            {errors.price && <p className="mt-1 text-xs text-danger">{errors.price.message}</p>}
          </div>
          <div>
            <Label htmlFor="mileage">Mileage *</Label>
            <Input id="mileage" type="number" {...register("mileage", { valueAsNumber: true })} />
            {errors.mileage && <p className="mt-1 text-xs text-danger">{errors.mileage.message}</p>}
          </div>
        </div>
      </div>

      {/* Specifications & Classification */}
      <div className="space-y-4 border-t border-border pt-6">
        <h2 className="font-display text-lg font-bold text-foreground">
          Specifications & Classification
        </h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <Label htmlFor="bodyType">Body Type *</Label>
            <Select id="bodyType" {...register("bodyType")}>
              <option value="Coupe">Coupe</option>
              <option value="SUV">SUV</option>
              <option value="Saloon">Saloon</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Estate">Estate</option>
              <option value="Convertible">Convertible</option>
              <option value="Pickup">Pickup</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="fuel">Fuel *</Label>
            <Select id="fuel" {...register("fuel")}>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="transmission">Transmission *</Label>
            <Select id="transmission" {...register("transmission")}>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="color">Exterior Colour *</Label>
            <Input id="color" placeholder="Portimao Blue..." {...register("color")} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="condition">Condition *</Label>
            <Select id="condition" {...register("condition")}>
              <option value="Approved Used">Approved Used</option>
              <option value="Used">Used</option>
              <option value="New">New</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="status">Forecourt Status *</Label>
            <Select id="status" {...register("status")}>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="vin">VIN / Chassis Number (Optional)</Label>
            <Input id="vin" placeholder="17-character VIN" {...register("vin")} />
          </div>
        </div>
      </div>

      {/* Description & Features */}
      <div className="space-y-4 border-t border-border pt-6">
        <h2 className="font-display text-lg font-bold text-foreground">
          Listing Content & Features
        </h2>
        <div>
          <Label htmlFor="description">Forecourt Description *</Label>
          <Textarea
            id="description"
            rows={4}
            placeholder="Detailed writeup of vehicle provenance, service history, and condition..."
            {...register("description")}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-danger">{errors.description.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="featuresInput">Features & Equipment List *</Label>
          <Textarea
            id="featuresInput"
            rows={3}
            placeholder="Sport Chrono, Bose Surround Sound, 20-inch alloys, Heated seats (separate with commas or newlines)"
            {...register("featuresInput")}
          />
        </div>

        <div>
          <Label htmlFor="imageUrlsInput">Gallery Image URLs *</Label>
          <p className="mb-1 text-xs text-muted-foreground">
            Enter full image URLs (one per line). The first URL will be used as the cover photo.
          </p>
          <Textarea
            id="imageUrlsInput"
            rows={3}
            placeholder="https://...&#10;https://..."
            {...register("imageUrlsInput")}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-border pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/vehicles")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              {isEditing ? "Saving Changes…" : "Publishing to Showroom…"}
            </>
          ) : (
            <>
              <Check className="size-4" />
              {isEditing ? "Save Vehicle Changes" : "Publish Vehicle Listing"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

