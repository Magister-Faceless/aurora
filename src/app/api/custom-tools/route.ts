import { NextRequest, NextResponse } from "next/server";
import { dbService } from "@/lib/db/db-service";

// GET /api/custom-tools?projectId=xxx - Get all custom tools for a project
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

    const tools = await dbService.getCustomTools(projectId);
    return NextResponse.json({ tools });
  } catch (error) {
    console.error("Failed to get custom tools:", error);
    return NextResponse.json(
      { error: "Failed to get custom tools" },
      { status: 500 }
    );
  }
}

// POST /api/custom-tools - Create a new custom tool
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const tool = await dbService.createCustomTool(body);
    return NextResponse.json({ tool });
  } catch (error) {
    console.error("Failed to create custom tool:", error);
    return NextResponse.json(
      { error: "Failed to create custom tool" },
      { status: 500 }
    );
  }
}

// PUT /api/custom-tools?id=xxx - Update a custom tool
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Tool ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();
    await dbService.updateCustomTool(id, body);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update custom tool:", error);
    return NextResponse.json(
      { error: "Failed to update custom tool" },
      { status: 500 }
    );
  }
}

// DELETE /api/custom-tools?id=xxx - Delete a custom tool
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Tool ID is required" },
        { status: 400 }
      );
    }

    await dbService.deleteCustomTool(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete custom tool:", error);
    return NextResponse.json(
      { error: "Failed to delete custom tool" },
      { status: 500 }
    );
  }
}
