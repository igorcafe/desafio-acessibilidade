import { client } from "@/api/client.ts";

type AnalysisResultResponse = {
  result: {
    id: string;
    message: string;
    ok: boolean;
    data?: any;
  }[];
};

export const analysePage = async (
  params: { url: string },
): Promise<AnalysisResultResponse> => {
  const resp = await client.post<AnalysisResultResponse>(
    "/api/analyse",
    params,
  );
  return resp.data;
};
