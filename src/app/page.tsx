"use client";
import { Altitude } from "@/components/Altitude";
import { Switch } from "@/components/Switch/Switch";
import { Table } from "@/components/Table";
import { useCrt } from "@/providers/use-crt";
import { Rocket } from "@/components/Rocket";
import { MapLink } from "@/components/MapLink";

export default function Dashboard() {
  const { state, dispatch } = useCrt();

  const handleCrtToggle = (checked: boolean) => {
    dispatch({ type: checked ? "enable" : "disable" });
  };

  return (
    <>
      <div className="min-h-screen text-green-400 p-6 font-mono grid-rows-auto">
        <div className="dashboard">
          <div className="col-span-3 flex justify-between">
            <h1 className="text-4xl font-bold tracking-widest self-center">
              STARLINK STATS
            </h1>
            <Switch
              checked={state.crt}
              onChange={handleCrtToggle}
              label="CRT Mode"
            />
          </div>
          <div className="col-span-3 panel-dark">
            <p className="tracking-widest text-lg">HELLO HUMAN_01</p>
          </div>
          <div className="col-span-2 panel">
            <Altitude />
          </div>
          <div className="row-span-2 panel">
            <Table />
          </div>
          <div className="panel-map">
            <MapLink />
          </div>
          <div className="panel-rocket">
            <Rocket />
          </div>
        </div>
      </div>
    </>
  );
}
