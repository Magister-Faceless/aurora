import { NextRequest, NextResponse } from "next/server";
import { dbService } from "@/lib/db/db-service";

// GET /api/projects - Get all projects
export async function GET() {
  try {
    const projects = await dbService.getAllProjects();
    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Failed to get projects:", error);
    return NextResponse.json(
      { error: "Failed to get projects" },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, rootPath, description } = body;

    if (!name || !rootPath) {
      return NextResponse.json(
        { error: "Name and rootPath are required" },
        { status: 400 }
      );
    }

    const project = await dbService.createProject({
      id: `proj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      root_path: rootPath,
      description,
    });

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Failed to create project:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}

// DELETE /api/projects - Delete a project
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    await dbService.deleteProject(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete project:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
