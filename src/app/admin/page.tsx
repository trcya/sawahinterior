import type { Metadata } from "next";
import { AdminAuthGate } from "@/components/AdminAuthGate";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard — Sawah Interior",
  description: "Panel pengelolaan produk, kategori, invoice, dan pesanan Sawah Interior.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <AdminAuthGate>
      <AdminDashboard />
    </AdminAuthGate>
  );
}
