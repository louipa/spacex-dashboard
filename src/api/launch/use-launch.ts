import { useParams } from "next/navigation";
import { useQuery } from "react-query";
import { API_URL, launchQueryKeys } from "./launch-query-keys";

export function useLaunch() {
  const { id } = useParams();

  const getLaunchFn = async () => {
    const response = await fetch(`${API_URL}/launches/${id}`);
    return response.json();
  };
  return useQuery({
    queryKey: launchQueryKeys.detail(Number(id)),
    queryFn: getLaunchFn,
    retry: 1,
  });
}
