import { NextRequest, NextResponse } from "next/server";
import { dbService } from "@/lib/db/db-service";

// GET /api/api-keys?projectId=xxx - Get all API keys for a project
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        { error: "projectId is required" },
        { status: 400 }
      );
    }

    const apiKeys = await dbService.getAPIKeys(projectId);
    return NextResponse.json({ apiKeys });
  } catch (error) {
    console.error("Failed to get API keys:", error);
    return NextResponse.json(
      { error: "Failed to get API keys" },
      { status: 500 }
    );
  }
}

// POST /api/api-keys - Create a new API key
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const apiKey = await dbService.createAPIKey(body);
    return NextResponse.json({ apiKey });
  } catch (error) {
    console.error("Failed to create API key:", error);
    return NextResponse.json(
      { error: "Failed to create API key" },
      { status: 500 }
    );
  }
}

// PUT /api/api-keys?id=xxx - Update an API key
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "API Key ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    await dbService.updateAPIKey(id, body);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update API key:", error);
    return NextResponse.json(
      { error: "Failed to update API key" },
      { status: 500 }
    );
  }
}

// DELETE /api/api-keys?id=xxx - Delete an API key
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "API Key ID is required" },
        { status: 400 }
      );
    }

    await dbService.deleteAPIKey(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete API key:", error);
    return NextResponse.json(
      { error: "Failed to delete API key" },
      { status: 500 }
    );
  }
}
