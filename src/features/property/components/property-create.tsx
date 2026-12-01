"use client";

import { useState } from "react";
import type { Property } from "@/lib/api/types";
import { PropertyCreated } from "./property-created";
import { PropertyForm } from "./property-form";

// The create property page below its `PageHeader`: the form or, once the property exists, the
// result.
export function PropertyCreate() {
  const [created, setCreated] = useState<Property | null>(null);

  return created ? (
    <PropertyCreated property={created} onAddAnother={() => setCreated(null)} />
  ) : (
    <PropertyForm onCreated={setCreated} />
  );
}
