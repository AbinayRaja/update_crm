import { http } from "../lib/http";

export const createDeal = async (params: any) => {
  const response = await http.post('/v1/deals', params);

  return response;
};
