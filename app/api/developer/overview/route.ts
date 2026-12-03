import { NextResponse } from "next/server";
import { ensureSchema, getSql } from "@/lib/db";
import { getSessionUser } from "@/lib/api/session";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureSchema();
  const sql = getSql();

  const projects = await sql`
    SELECT
      id,
      name,
      slug,
      rate_limit_per_min AS "rateLimitPerMin",
      monthly_quota AS "monthlyQuota",
      created_at AS "createdAt"
    FROM api_projects
    WHERE user_id = ${user.id}
    ORDER BY created_at ASC
    LIMIT 1
  `;

  const project = projects[0] || null;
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

  const projectId = String(project.id);

  const [summaryRows, keyCountRows, timeRows, endpointRows, recentRows] = await Promise.all([
    sql`
      SELECT
        COUNT(*)::int AS total_requests,
        COUNT(*) FILTER (WHERE success = true)::int AS successful_requests,
        COUNT(*) FILTER (WHERE success = false)::int AS failed_requests,
        COALESCE(ROUND(AVG(duration_ms)), 0)::int AS avg_duration_ms,
        COALESCE(SUM(GREATEST(0, input_bytes - output_bytes)) FILTER (WHERE success = true), 0)::bigint AS total_bytes_saved
      FROM api_usage
      WHERE project_id = ${projectId}
    `,
    sql`
      SELECT COUNT(*)::int AS active_keys
      FROM api_keys
      WHERE project_id = ${projectId} AND status = 'active'
    `,
    sql`
      SELECT
        TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS day,
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE success = true)::int AS success,
        COUNT(*) FILTER (WHERE success = false)::int AS failed
      FROM api_usage
      WHERE project_id = ${projectId}
        AND created_at >= NOW() - INTERVAL '14 days'
      GROUP BY DATE_TRUNC('day', created_at)
      ORDER BY DATE_TRUNC('day', created_at) ASC
    `,
    sql`
      SELECT
        endpoint,
        COUNT(*)::int AS count,
        COUNT(*) FILTER (WHERE success = true)::int AS "successCount",
        COALESCE(ROUND(AVG(duration_ms)), 0)::int AS "avgDurationMs"
      FROM api_usage
      WHERE project_id = ${projectId}
      GROUP BY endpoint
      ORDER BY count DESC
      LIMIT 10
    `,
    sql`
      SELECT
        u.id::text AS id,
        u.endpoint,
        u.method,
        u.status_code AS "statusCode",
        u.success,
        u.duration_ms AS "durationMs",
        u.input_bytes::bigint AS "inputBytes",
        u.output_bytes::bigint AS "outputBytes",
        u.input_format AS "inputFormat",
        u.output_format AS "outputFormat",
        u.error_message AS "errorMessage",
        u.created_at AS "createdAt",
        COALESCE(k.name, 'Deleted Key') AS "keyName"
      FROM api_usage u
      LEFT JOIN api_keys k ON k.id = u.api_key_id
      WHERE u.project_id = ${projectId}
      ORDER BY u.created_at DESC
      LIMIT 50
    `,
  ]);

  const s = summaryRows[0] || {};
  return NextResponse.json({
    project,
    summary: {
      totalRequests: Number(s.total_requests || 0),
      successfulRequests: Number(s.successful_requests || 0),
      failedRequests: Number(s.failed_requests || 0),
      activeKeysCount: Number(keyCountRows[0]?.active_keys || 0),
      avgDurationMs: Number(s.avg_duration_ms || 0),
      totalBytesSaved: Number(s.total_bytes_saved || 0),
    },
    requestsOverTime: timeRows,
    topEndpoints: endpointRows,
    recentUsage: recentRows.map((r) => ({
      ...r,
      inputBytes: Number(r.inputBytes || 0),
      outputBytes: Number(r.outputBytes || 0),
    })),
  });
}
