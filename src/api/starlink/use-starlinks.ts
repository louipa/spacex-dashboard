import { useQuery, UseQueryResult } from "react-query";
import { API_URL, Starlink, starlinkQueryKeys } from "./starlink-query-keys";

export function useStarlinks(): UseQueryResult<Starlink[]> {
  const getStarlinksFn = async () => {
    const response = await fetch(`${API_URL}/starlink`);
    return response.json();
  };
  return useQuery<Starlink[]>({
    queryKey: starlinkQueryKeys.all,
    queryFn: getStarlinksFn,
    retry: 1,
  });
}
