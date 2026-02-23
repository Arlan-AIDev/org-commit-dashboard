import { getOrgData } from "@/lib/github";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const org = url.searchParams.get("org") || undefined;

  try {
    const data = await getOrgData({ org });
    return Response.json(data, {
      headers: {
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json(
      {
        org: org || "Arlan-AIDev",
        generatedAt: new Date().toISOString(),
        repos: [],
        summary: {
          commitsLast7Days: 0,
          activeRepos: 0,
          topCommitters: []
        },
        error: message
      },
      {
        status: 500
      }
    );
  }
}
