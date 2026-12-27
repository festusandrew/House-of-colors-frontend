import { StoreChrome } from "@/components/layout/StoreChrome";
import StoreNotFound from "./(store)/not-found";

/** Addresses that match no page at all, so no section layout has rendered. */
export default function NotFound() {
  return <StoreChrome><StoreNotFound /></StoreChrome>;
}
