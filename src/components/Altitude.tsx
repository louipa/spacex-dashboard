import { useStarlinks } from "@/api/starlink/use-starlinks";
import { useMemo } from "react";
import { Scatter } from "react-chartjs-2";
import { Chart as ChartJS, ChartOptions, LinearScale } from "chart.js/auto";
import { Loading } from "./Loading";
import { ErrorMessage } from "./ErrorMessage";

ChartJS.register(LinearScale);

const chartOptions: ChartOptions<"scatter"> = {
  interaction: {
    mode: "index",
  },
  scales: {
    y: {
      grid: {
        color: "rgba(0, 255, 0, 0.2)",
      },
    },
    x: {
      grid: {
        color: "rgba(0, 255, 0, 0.2)",
      },
    },
  },
};

export function Altitude() {
  const { data: starlinks = [], isLoading, isError } = useStarlinks();
  const visibleStarlinks = useMemo(() => {
    return starlinks
      .filter((starlink) => starlink.height_km !== null)
      .sort((a, b) =>
        a.spaceTrack.LAUNCH_DATE.localeCompare(b.spaceTrack.LAUNCH_DATE)
      );
  }, [starlinks]);

  const altitudeData = useMemo(
    () => ({
      labels: visibleStarlinks.map(
        (starlink) => starlink.spaceTrack.OBJECT_NAME
      ),
      datasets: [
        {
          label: "Altitude by launch date",
          data: visibleStarlinks.map((starlink, index) => ({
            x: index,
            y: starlink.height_km,
          })),
        },
      ],
    }),
    [visibleStarlinks]
  );

  return (
    <div className="pb-10 h-full min-h-[50vh]">
      <h1>Altitude</h1>
      {isLoading ? (
        <Loading />
      ) : isError ? (
        <ErrorMessage />
      ) : (
        <div className="flex justify-center items-center h-full w-full">
          <Scatter data={altitudeData} options={chartOptions} />
        </div>
      )}
    </div>
  );
}
