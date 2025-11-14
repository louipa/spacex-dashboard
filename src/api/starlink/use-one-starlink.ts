import { useParams } from "next/navigation";
import { useQuery } from "react-query";
import { API_URL, starlinkQueryKeys } from "./starlink-query-keys";

export function useOneStarlink() {
  const { id } = useParams();

  const getOneStarlinkFn = async () => {
    const response = await fetch(`${API_URL}/starlink/${id}`);
    return response.json();
  };
  return useQuery({
    queryKey: starlinkQueryKeys.detail(Number(id)),
    queryFn: getOneStarlinkFn,
    retry: 1,
  });
}
