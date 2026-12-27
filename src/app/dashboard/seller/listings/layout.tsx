import { ApprovedOnly } from "../approved-only";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ApprovedOnly>{children}</ApprovedOnly>;
}
