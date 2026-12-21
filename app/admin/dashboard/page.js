
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";

export default async function AdminDashboard() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("admin_session")?.value;

  if (!verifyAdminSession(sessionToken)) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-[#050810] p-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-white">
          Lead<span className="text-[#7899d4]">Desk</span> Dashboard
        </h1>

        <p className="mt-3 text-gray-400">
          Welcome to the Admin Dashboard.
        </p>

        <div className="mt-8 rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
          <h2 className="text-xl font-semibold text-white">
            Admin Access Verified
          </h2>

          <p className="mt-2 text-gray-400">
            Your administrator session is valid.
          </p>
        </div>
      </div>
    </main>
  );
}
