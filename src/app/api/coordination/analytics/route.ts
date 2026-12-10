import { loadCoordinationAnalytics } from "@/lib/coordination-analytics-server";
import { errorResponse, headers } from "@/lib/coordination-server";

export async function GET(request: Request) {
  try {
    const data = await loadCoordinationAnalytics(new URL(request.url).searchParams);
    return Response.json(data, { headers });
  } catch (error) { return errorResponse(error); }
}
