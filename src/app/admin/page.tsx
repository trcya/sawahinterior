import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard — Sawah Interior",
  description: "Panel pengelolaan produk, kategori, dan pesanan Sawah Interior.",
};

export default function AdminPage() {
  return <AdminDashboard />;
}
