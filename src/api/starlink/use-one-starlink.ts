import { useParams } from "next/navigation";
import { useQuery } from "react-query";
import { API_URL, Starlink, starlinkQueryKeys } from "./starlink-query-keys";

export function useOneStarlink() {
  const { id } = useParams();

  if (!id) {
    throw new Error("Starlink ID is required");
  }

  const getOneStarlinkFn = async () => {
    const response = await fetch(`${API_URL}/starlink/${id}`);
    return response.json();
  };
  return useQuery<Starlink>({
    queryKey: starlinkQueryKeys.detail(String(id)),
    queryFn: getOneStarlinkFn,
    retry: 1,
  });
}
