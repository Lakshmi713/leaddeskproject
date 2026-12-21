
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import clientPromise from "@/lib/mongodb";
import { verifyAdminSession } from "@/lib/admin-auth";
import { ObjectId } from "mongodb";

// GET: Retrieve all leads
export async function GET(request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("admin_session")?.value;

    if (!verifyAdminSession(sessionToken)) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const budget = searchParams.get("budget") || "";

    const client = await clientPromise;
    const db = client.db("leaddesk");
    const leads = db.collection("leads");

    const filter = {};

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { email: { $regex: escapedSearch, $options: "i" } },
        { phone: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (budget) {
      filter.budget = budget;
    }

    const results = await leads
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(500)
      .toArray();

    const formattedLeads = results.map((lead) => ({
      ...lead,
      _id: lead._id.toString(),
      createdAt: lead.createdAt?.toISOString(),
      updatedAt: lead.updatedAt?.toISOString(),
      statusHistory: (lead.statusHistory || []).map((item) => ({
        ...item,
        changedAt: item.changedAt?.toISOString(),
      })),
    }));

    return NextResponse.json({
      leads: formattedLeads,
      total: formattedLeads.length,
    });
  } catch (error) {
    console.error("Fetch leads error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve enquiries." },
      { status: 500 }
    );
  }
}

// PATCH: Update lead status
export async function PATCH(request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("admin_session")?.value;

    if (!verifyAdminSession(sessionToken)) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { leadId, status } = await request.json();

    const allowedStatuses = [
      "new",
      "contacted",
      "qualified",
      "converted",
      "lost",
    ];

    if (
      !leadId ||
      !ObjectId.isValid(leadId) ||
      !allowedStatuses.includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid lead ID or status." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("leaddesk");
    const leads = db.collection("leads");

    const result = await leads.updateOne(
      { _id: new ObjectId(leadId) },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
        $push: {
          statusHistory: {
            status,
            changedAt: new Date(),
          },
        },
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Lead status updated successfully.",
      status,
    });
  } catch (error) {
    console.error("Update lead status error:", error);

    return NextResponse.json(
      { error: "Unable to update lead status." },
      { status: 500 }
    );
  }
}

// DELETE: Permanently delete a lead
export async function DELETE(request) {
  try {
    // 1. Verify admin session
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("admin_session")?.value;

    if (!verifyAdminSession(sessionToken)) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // 2. Read lead ID
    const { leadId } = await request.json();

    // 3. Validate lead ID
    if (!leadId || !ObjectId.isValid(leadId)) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    // 4. Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("leaddesk");
    const leads = db.collection("leads");

    // 5. Delete lead
    const result = await leads.deleteOne({
      _id: new ObjectId(leadId),
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Lead deleted successfully.",
    });
  } catch (error) {
    console.error("Delete lead error:", error);

    return NextResponse.json(
      { error: "Unable to delete lead." },
      { status: 500 }
    );
  }
}
