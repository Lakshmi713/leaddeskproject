
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function LeadDetailsPage() {
  const { id } = useParams();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchLead() {
      try {
        setLoading(true);

        const response = await fetch(`/api/admin/leads/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to fetch lead details");
        }

        setLead(data.lead);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchLead();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050810] p-10 text-center text-gray-400">
        Loading lead details...
      </main>
    );
  }

  if (error || !lead) {
    return (
      <main className="min-h-screen bg-[#050810] p-10 text-center text-red-400">
        {error || "Lead not found"}
      </main>
    );
  }

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <main className="min-h-screen bg-[#050810] p-6 md:p-10">
      <div className="mx-auto max-w-5xl">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Lead<span className="text-[#7899d4]">Desk</span>
            </h1>
            <p className="mt-2 text-gray-400">Customer Details</p>
          </div>

          <Link
            href="/admin/dashboard/leads"
            className="rounded-lg border border-[#243B64] px-5 py-3 text-sm text-[#9db9ed] hover:bg-[#142342]"
          >
            Back to Leads
          </Link>
        </div>

        <div className="mt-8 rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">
                {lead.name}
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                Lead ID: {lead._id}
              </p>
            </div>

            <span className="rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm capitalize text-blue-400">
              {lead.status || "new"}
            </span>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-400">Email</p>
              <p className="mt-2 break-all text-white">{lead.email}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Phone</p>
              <p className="mt-2 text-white">{lead.phone}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Company</p>
              <p className="mt-2 text-white">{lead.company || "-"}</p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Budget</p>
              <p className="mt-2 text-white">{lead.budget || "-"}</p>
            </div>

            <div className="sm:col-span-2">
              <p className="text-sm text-gray-400">Message</p>
              <p className="mt-2 whitespace-pre-wrap break-words text-white">
                {lead.message || "No message provided"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
            <p className="text-sm text-gray-400">Enquiry Created</p>
            <p className="mt-3 text-white">{formatDate(lead.createdAt)}</p>
          </div>

          <div className="rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
            <p className="text-sm text-gray-400">Last Updated</p>
            <p className="mt-3 text-white">{formatDate(lead.updatedAt)}</p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[#243B64] bg-[#0B1426] p-6">
          <h2 className="text-xl font-semibold text-white">
            Activity History
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Track the status changes of this lead.
          </p>

          <div className="mt-6 space-y-6">
            {[...(lead.statusHistory || [])]
              .reverse()
              .map((activity, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#385b91] bg-[#142342] text-blue-400">
                    {index + 1}
                  </div>

                  <div>
                    <p className="font-semibold capitalize text-white">
                      {activity.status}
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Status updated
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(activity.changedAt)}
                    </p>
                  </div>
                </div>
              ))}

            {(!lead.statusHistory ||
              lead.statusHistory.length === 0) && (
              <p className="text-sm text-gray-400">
                No activity history available.
              </p>
            )}
          </div>
        </div>

      </div>
    </main>
  );
}
