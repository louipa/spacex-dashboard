import { useQuery } from "react-query";
import { API_URL, launchQueryKeys } from "./launch-query-keys";

export function useLaunches() {
  const getLaunchesFn = async () => {
    const response = await fetch(`${API_URL}/launches`);
    return response.json();
  };
  return useQuery({
    queryKey: launchQueryKeys.all,
    queryFn: getLaunchesFn,
    retry: 1,
  });
}
