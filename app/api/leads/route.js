
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

const allowedBudgets = [
  "Below ₹50,000",
  "₹50,000 - ₹1,00,000",
  "₹1,00,000 - ₹5,00,000",
  "Above ₹5,00,000",
];

function errorResponse(message, status) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request) {
  try {
    // 1. Parse request body
    let data;

    try {
      data = await request.json();
    } catch {
      return errorResponse("Invalid request data.", 400);
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return errorResponse("Invalid request data.", 400);
    }

    // 2. Honeypot spam protection
    if (
      typeof data.website === "string" &&
      data.website.trim() !== ""
    ) {
      return errorResponse("Spam submission detected.", 400);
    }

    // 3. Validate required fields
    const { name, email, phone, company, budget, message } = data;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof company !== "string" ||
      typeof budget !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !company.trim() ||
      !budget.trim() ||
      !message.trim()
    ) {
      return errorResponse("All fields are required.", 400);
    }

    // 4. Clean input
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanCompany = company.trim();
    const cleanBudget = budget.trim();
    const cleanMessage = message.trim();

    // 5. Validate formats and lengths
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[6-9]\d{9}$/;

    if (cleanName.length < 2 || cleanName.length > 100) {
      return errorResponse("Name must contain 2-100 characters.", 400);
    }

    if (!emailPattern.test(cleanEmail) || cleanEmail.length > 254) {
      return errorResponse("Invalid email address.", 400);
    }

    if (!phonePattern.test(cleanPhone)) {
      return errorResponse("Invalid mobile number.", 400);
    }

    if (cleanCompany.length > 150) {
      return errorResponse("Company name cannot exceed 150 characters.", 400);
    }

    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      return errorResponse("Message must contain 10-2000 characters.", 400);
    }

    if (!allowedBudgets.includes(cleanBudget)) {
      return errorResponse("Invalid budget selection.", 400);
    }

    // 6. Connect to MongoDB
    const client = await clientPromise;
    const db = client.db("leaddesk");
    const leads = db.collection("leads");

    // 7. Identify client IP
    const forwardedFor = request.headers.get("x-forwarded-for");
    const realIp = request.headers.get("x-real-ip");

    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      realIp?.trim() ||
      "unknown";

    // 8. Rate limiting: maximum 5 requests per IP
    // in a fixed one-hour window starting with the first request.
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    const rateLimits = db.collection("rateLimitCounters");

    await rateLimits.createIndex({ ip: 1 }, { unique: true });

    try {
      await rateLimits.findOneAndUpdate(
        {
          ip,
          $or: [
            { windowStart: { $exists: false } },
            { windowStart: { $lte: oneHourAgo } },
            {
              windowStart: { $gt: oneHourAgo },
              count: { $lt: 5 },
            },
          ],
        },
        [
          {
            $set: {
              ip,
              windowStart: {
                $cond: [
                  {
                    $lte: [
                      { $ifNull: ["$windowStart", new Date(0)] },
                      oneHourAgo,
                    ],
                  },
                  now,
                  "$windowStart",
                ],
              },
              count: {
                $cond: [
                  {
                    $lte: [
                      { $ifNull: ["$windowStart", new Date(0)] },
                      oneHourAgo,
                    ],
                  },
                  1,
                  { $add: [{ $ifNull: ["$count", 0] }, 1] },
                ],
              },
            },
          },
        ],
        {
          upsert: true,
          returnDocument: "after",
        }
      );
    } catch (rateLimitError) {
      if (rateLimitError.code === 11000) {
        return errorResponse(
          "Too many submissions. Please try again after one hour.",
          429
        );
      }

      throw rateLimitError;
    }

    // 9. Check duplicate email or phone within 24 hours
    const twentyFourHoursAgo = new Date(
      now.getTime() - 24 * 60 * 60 * 1000
    );

    const existingLead = await leads.findOne({
      $or: [
        { email: cleanEmail },
        { phone: cleanPhone },
      ],
      createdAt: { $gte: twentyFourHoursAgo },
    });

    // 10. Update existing enquiry
    if (existingLead) {
      await leads.updateOne(
        { _id: existingLead._id },
        {
          $set: {
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            company: cleanCompany,
            budget: cleanBudget,
            message: cleanMessage,
            updatedAt: now,
          },
        }
      );

      return NextResponse.json(
        {
          message: "Your existing enquiry has been updated successfully.",
        },
        { status: 200 }
      );
    }

    // 11. Save new lead
    await leads.insertOne({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      company: cleanCompany,
      budget: cleanBudget,
      message: cleanMessage,
      status: "new",
      createdAt: now,
      updatedAt: now,
      statusHistory: [
        {
          status: "new",
          changedAt: now,
        },
      ],
    });

    return NextResponse.json(
      {
        message: "Enquiry submitted and saved successfully!",
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Lead submission error:", error);

    return NextResponse.json(
      { error: "Unable to submit enquiry. Please try again." },
      { status: 500 }
    );
  }
}
