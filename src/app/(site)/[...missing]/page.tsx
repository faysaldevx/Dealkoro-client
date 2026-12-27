import { notFound } from "next/navigation";

// Unknown URLs get the 404 page inside the normal site layout.
export default function Missing() {
  notFound();
}
