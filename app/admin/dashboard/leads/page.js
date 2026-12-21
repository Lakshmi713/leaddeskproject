
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LeadsPage() {
  const router = useRouter();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [budget, setBudget] = useState("");
  const [error, setError] = useState("");

  const fetchLeads = useCallback(async () => {
    try {
      const params = new URLSearchParams();

      if (search) params.set("search", search);
      if (budget) params.set("budget", budget);

      const response = await fetch(
        `/api/admin/leads?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch leads.");
      }

      setLeads(data.leads || []);
      setError("");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [search, budget]);

  useEffect(() => {
  let cancelled = false;

  async function loadLeads() {
    try {
      const params = new URLSearchParams();

      if (search) params.set("search", search);
      if (budget) params.set("budget", budget);

      const response = await fetch(
        `/api/admin/leads?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch leads.");
      }

      if (!cancelled) {
        setLeads(data.leads || []);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(err.message || "Something went wrong.");
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  }

  loadLeads();

  return () => {
    cancelled = true;
  };
}, [search, budget]);

  async function handleLogout() {
    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
      });

      if (!response.ok) {
        alert("Unable to logout. Please try again.");
        return;
      }

      router.replace("/admin/login");
    } catch {
      alert("Something went wrong while logging out.");
    }
  }

  async function updateStatus(id, newStatus) {
    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Unable to update status.");
        return;
      }

      await fetchLeads();
    } catch {
      alert("Something went wrong while updating status.");
    }
  }

  async function deleteLead(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lead?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Unable to delete lead.");
        return;
      }

      alert("Lead deleted successfully!");
      await fetchLeads();
    } catch {
      alert("Something went wrong while deleting the lead.");
    }
  }

  function exportCSV() {
    if (leads.length === 0) {
      alert("No leads available to export.");
      return;
    }

    const headers = [
      "Name",
      "Email",
      "Phone",
      "Company",
      "Budget",
      "Message",
      "Status",
      "Created At",
    ];

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      // Prevent spreadsheet formula injection.
      if (/^[\s]*[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = leads.map((lead) => [
      lead.name,
      lead.email,
      lead.phone,
      lead.company,
      lead.budget,
      lead.message,
      lead.status,
      lead.createdAt,
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "leaddesk-leads.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  const totalLeads = leads.length;

  const newLeads = leads.filter(
    (lead) => lead.status === "new"
  ).length;

  const contactedLeads = leads.filter(
    (lead) => lead.status === "contacted"
  ).length;

  const qualifiedLeads = leads.filter(
    (lead) => lead.status === "qualified"
  ).length;

  const convertedLeads = leads.filter(
    (lead) => lead.status === "converted"
  ).length;

  const lostLeads = leads.filter(
    (lead) => lead.status === "lost"
  ).length;

  return (
    <main className="min-h-screen bg-[#050810] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#7899d4]">
              Lead Management
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Manage and track all customer enquiries.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setLoading(true);
                fetchLeads();
              }}
              className="rounded-full border border-[#456ba9] bg-[#0b1426] px-5 py-2 text-sm font-semibold text-[#9bb9ed] transition hover:bg-[#294875] hover:text-white"
            >
              Refresh Leads
            </button>

            <button
              onClick={handleLogout}
              className="rounded-full border border-red-500/50 bg-red-500/10 px-5 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

          <div className="rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
            <p className="text-sm text-gray-400">Total Leads</p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              {totalLeads}
            </h2>
          </div>

          <div className="rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
            <p className="text-sm text-gray-400">New Leads</p>
            <h2 className="mt-3 text-3xl font-bold text-blue-400">
              {newLeads}
            </h2>
          </div>

          <div className="rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
            <p className="text-sm text-gray-400">Contacted Leads</p>
            <h2 className="mt-3 text-3xl font-bold text-yellow-400">
              {contactedLeads}
            </h2>
          </div>

          <div className="rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
            <p className="text-sm text-gray-400">Qualified Leads</p>
            <h2 className="mt-3 text-3xl font-bold text-purple-400">
              {qualifiedLeads}
            </h2>
          </div>

          <div className="rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
            <p className="text-sm text-gray-400">Converted Leads</p>
            <h2 className="mt-3 text-3xl font-bold text-green-400">
              {convertedLeads}
            </h2>
          </div>

          <div className="rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
            <p className="text-sm text-gray-400">Lost Leads</p>
            <h2 className="mt-3 text-3xl font-bold text-red-400">
              {lostLeads}
            </h2>
          </div>

        </div>

        {/* Search, Budget Filter and CSV Export */}
        <div className="mt-10 flex flex-col gap-4 rounded-xl border border-[#243B64] bg-[#0B1426] p-5 md:flex-row">

          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => {
              setLoading(true);
              setSearch(e.target.value);
            }}
            className="w-full rounded-lg border border-[#243B64] bg-[#050810] px-4 py-3 text-white outline-none focus:border-blue-500"
          />

          <select
            value={budget}
            onChange={(e) => {
              setLoading(true);
              setBudget(e.target.value);
            }}
            className="rounded-lg border border-[#243B64] bg-[#050810] px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="">All Budgets</option>
            <option value="Below ₹50,000">Below ₹50,000</option>
            <option value="₹50,000 - ₹1,00,000">
              ₹50,000 - ₹1,00,000
            </option>
            <option value="₹1,00,000 - ₹5,00,000">
              ₹1,00,000 - ₹5,00,000
            </option>
            <option value="Above ₹5,00,000">
              Above ₹5,00,000
            </option>
          </select>

          <button
            onClick={exportCSV}
            disabled={leads.length === 0 || loading}
            className="whitespace-nowrap rounded-lg bg-[#294875] px-6 py-3 font-semibold text-white transition hover:bg-[#456ba9] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Export CSV
          </button>

        </div>

        {/* Error Message */}
        {error && (
          <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
            {error}
          </p>
        )}

        {/* Leads Table */}
        <div className="mt-8 overflow-x-auto rounded-xl border border-[#243B64] bg-[#0B1426]">

          {loading ? (
            <p className="p-8 text-center text-slate-400">
              Loading leads...
            </p>
          ) : leads.length === 0 ? (
            <p className="p-8 text-center text-slate-400">
              No leads found.
            </p>
          ) : (
            <table className="w-full min-w-[1000px] text-left text-sm">

              <thead className="border-b border-[#243B64] bg-[#101d35] text-[#9bb9ed]">
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Budget</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created At</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {leads.map((lead) => (
                  <tr
                    key={lead._id}
                    className="border-b border-[#243B64]/60 transition hover:bg-[#14233d]"
                  >
                    <td className="p-4 font-medium text-white">
                      {lead.name}
                    </td>

                    <td className="p-4 text-slate-300">
                      {lead.email}
                    </td>

                    <td className="p-4 text-slate-300">
                      {lead.phone}
                    </td>

                    <td className="p-4 text-slate-300">
                      {lead.budget}
                    </td>

                    <td className="p-4">
                      <select
                        value={lead.status || "new"}
                        onChange={(e) =>
                          updateStatus(lead._id, e.target.value)
                        }
                        className="rounded-lg border border-[#456ba9] bg-[#050810] px-3 py-2 text-white outline-none"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="converted">Converted</option>
                        <option value="lost">Lost</option>
                      </select>
                    </td>

                    <td className="p-4 text-slate-400">
                      {lead.createdAt
                        ? new Date(lead.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">

                        <Link
                          href={`/admin/dashboard/leads/${lead._id}`}
                          className="font-medium text-blue-400 hover:text-blue-300"
                        >
                          View
                        </Link>

                        <button
                          onClick={() => deleteLead(lead._id)}
                          className="font-medium text-red-400 hover:text-red-300"
                        >
                          Delete
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          )}

        </div>

        <p className="mt-4 text-sm text-slate-500">
          Showing {leads.length} leads.
        </p>

      </div>
    </main>
  );
}
