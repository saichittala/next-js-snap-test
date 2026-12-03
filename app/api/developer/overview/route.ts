import { NextResponse } from "next/server";
import { getSanityServerClient } from "@/lib/sanity/client";
import { getSessionUser } from "@/lib/api/session";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = getSanityServerClient();

  const project = await client.fetch<{
    id: string;
    name: string;
    slug: string;
    rateLimitPerMin: number;
    monthlyQuota: number;
    createdAt: string;
  } | null>(
    `*[_type == "apiProject" && userId == $userId] | order(createdAt asc)[0]{
      "id": _id,
      name,
      slug,
      rateLimitPerMin,
      monthlyQuota,
      createdAt
    }`,
    { userId: user.id }
  );

  if (!project) {
    return NextResponse.json({
      project: null,
      summary: {
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        activeKeysCount: 0,
        avgDurationMs: 0,
        totalBytesSaved: 0,
      },
      requestsOverTime: [],
      topEndpoints: [],
      recentUsage: [],
    });
  }

  const [activeKeysCount, usageRows] = await Promise.all([
    client.fetch<number>(
      `count(*[_type == "apiKey" && projectId == $projectId && status == "active"])`,
      { projectId: project.id }
    ),
    client.fetch<
      {
        id: string;
        endpoint: string;
        method: string;
        statusCode: number;
        success: boolean;
        durationMs: number;
        inputBytes: number;
        outputBytes: number;
        inputFormat: string | null;
        outputFormat: string | null;
        errorMessage: string | null;
        createdAt: string;
        keyName: string;
      }[]
    >(
      `*[_type == "apiUsage" && projectId == $projectId] | order(createdAt desc)[0...500]{
        "id": _id,
        endpoint,
        method,
        statusCode,
        success,
        durationMs,
        inputBytes,
        outputBytes,
        inputFormat,
        outputFormat,
        errorMessage,
        createdAt,
        "keyName": coalesce(*[_type == "apiKey" && _id == ^.apiKeyId][0].name, "Deleted Key")
      }`,
      { projectId: project.id }
    ),
  ]);

  let successfulRequests = 0;
  let failedRequests = 0;
  let totalDuration = 0;
  let totalBytesSaved = 0;

  const cutoffMs = Date.now() - 14 * 24 * 60 * 60 * 1000;
  const dayMap = new Map<string, { day: string; total: number; success: number; failed: number }>();
  const epMap = new Map<string, { endpoint: string; count: number; successCount: number; durationSum: number }>();

  for (const row of usageRows) {
    if (row.success) {
      successfulRequests++;
      totalBytesSaved += Math.max(0, (row.inputBytes || 0) - (row.outputBytes || 0));
    } else {
      failedRequests++;
    }
    totalDuration += row.durationMs || 0;

    const ts = new Date(row.createdAt).getTime();
    if (ts >= cutoffMs) {
      const day = row.createdAt.slice(0, 10);
      const entry = dayMap.get(day) || { day, total: 0, success: 0, failed: 0 };
      entry.total++;
      if (row.success) entry.success++;
      else entry.failed++;
      dayMap.set(day, entry);
    }

    const epEntry = epMap.get(row.endpoint) || {
      endpoint: row.endpoint,
      count: 0,
      successCount: 0,
      durationSum: 0,
    };
    epEntry.count++;
    if (row.success) epEntry.successCount++;
    epEntry.durationSum += row.durationMs || 0;
    epMap.set(row.endpoint, epEntry);
  }

  const totalRequests = usageRows.length;
  const requestsOverTime = Array.from(dayMap.values()).sort((a, b) => a.day.localeCompare(b.day));
  const topEndpoints = Array.from(epMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
    .map((e) => ({
      endpoint: e.endpoint,
      count: e.count,
      successCount: e.successCount,
      avgDurationMs: e.count ? Math.round(e.durationSum / e.count) : 0,
    }));

  return NextResponse.json({
    project,
    summary: {
      totalRequests,
      successfulRequests,
      failedRequests,
      activeKeysCount: Number(activeKeysCount || 0),
      avgDurationMs: totalRequests ? Math.round(totalDuration / totalRequests) : 0,
      totalBytesSaved,
    },
    requestsOverTime,
    topEndpoints,
    recentUsage: usageRows.slice(0, 50),
  });
}
