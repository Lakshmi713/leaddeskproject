
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import clientPromise from "@/lib/mongodb";
import { verifyAdminSession } from "@/lib/admin-auth";
import { ObjectId } from "mongodb";

const allowedStatuses = [
  "new",
  "contacted",
  "qualified",
  "converted",
  "lost",
];

async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("admin_session")?.value;

  return verifyAdminSession(sessionToken);
}

// GET: Retrieve individual lead
export async function GET(request, { params }) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("leaddesk");

    const lead = await db.collection("leads").findOne({
      _id: new ObjectId(id),
    });

    if (!lead) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    const formattedLead = {
      ...lead,
      _id: lead._id.toString(),
      createdAt: lead.createdAt?.toISOString(),
      updatedAt: lead.updatedAt?.toISOString(),
      statusHistory: (lead.statusHistory || []).map((item) => ({
        ...item,
        changedAt: item.changedAt?.toISOString(),
      })),
    };

    return NextResponse.json({ lead: formattedLead });
  } catch (error) {
    console.error("Fetch individual lead error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve lead details." },
      { status: 500 }
    );
  }
}

// PATCH: Update lead status
export async function PATCH(request, { params }) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const { status } = await request.json();

    if (!ObjectId.isValid(id) || !allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid lead ID or status." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("leaddesk");
    const leads = db.collection("leads");

    const leadId = new ObjectId(id);
    const existingLead = await leads.findOne({ _id: leadId });

    if (!existingLead) {
      return NextResponse.json(
        { error: "Lead not found." },
        { status: 404 }
      );
    }

    if (existingLead.status === status) {
      return NextResponse.json({
        message: "Lead already has this status.",
        status,
      });
    }

    const now = new Date();

    await leads.updateOne(
      { _id: leadId },
      {
        $set: {
          status,
          updatedAt: now,
        },
        $push: {
          statusHistory: {
            status,
            changedAt: now,
          },
        },
      }
    );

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

// DELETE: Permanently delete individual lead
export async function DELETE(request, { params }) {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid lead ID." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("leaddesk");

    const result = await db.collection("leads").deleteOne({
      _id: new ObjectId(id),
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
