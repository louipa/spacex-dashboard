import { Starlink } from "@/api/starlink/starlink-query-keys";
import Link from "next/link";
import { useStarlinks } from "@/api/starlink/use-starlinks";
import { Loading } from "./Loading";
import { ErrorMessage } from "./ErrorMessage";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { Table } from "@tanstack/react-table";
import { useState } from "react";

const columnHelper = createColumnHelper<Starlink>();

const columns = [
  columnHelper.accessor("spaceTrack.OBJECT_NAME", {
    header: "Name",
    cell: (info) => (
      <Link
        href={`/starlink/${info.row.original.id}`}
        className="text-green-400 hover:text-green-300 hover:underline transition-colors"
      >
        {info.getValue()}
      </Link>
    ),
  }),
  columnHelper.accessor("spaceTrack.LAUNCH_DATE", {
    header: "Launch Date",
  }),
  columnHelper.accessor("height_km", {
    header: "Height (km)",
    cell: (info) => info.getValue()?.toFixed(2),
  }),
];

function Pagination({ table }: { table: Table<Starlink> }) {
  return (
    <>
      <div className="flex items-center gap-2 mt-4 retro-text">
        <button
          className="retro-button"
          onClick={() => table.firstPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {"<<"}
        </button>
        <button
          className="retro-button"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {"<"}
        </button>
        <button
          className="retro-button"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {">"}
        </button>
        <button
          className="retro-button"
          onClick={() => table.lastPage()}
          disabled={!table.getCanNextPage()}
        >
          {">>"}
        </button>
        <span className="flex items-center gap-1 tracking-wider">
          <div>Page</div>
          <strong>
            {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount().toLocaleString()}
          </strong>
        </span>
        <span className="flex items-center gap-1 tracking-wider">
          | Go to page:
          <input
            type="number"
            min="1"
            max={table.getPageCount()}
            defaultValue={table.getState().pagination.pageIndex + 1}
            onChange={(e) => {
              const page = e.target.value ? Number(e.target.value) - 1 : 0;
              table.setPageIndex(page);
            }}
            className="retro-input"
          />
        </span>
      </div>
      <div className="mt-2 retro-text-secondary">
        Showing {table.getRowModel().rows.length.toLocaleString()} of{" "}
        {table.getRowCount().toLocaleString()} Rows
      </div>
    </>
  );
}

// https://tanstack.com/table/latest/docs/framework/react/examples/pagination
export function Table() {
  const { data: starlinks = [], isLoading, isError } = useStarlinks();
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 15,
  });

  const table = useReactTable({
    data: starlinks,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: {
      pagination,
    },
  });

  return (
    <>
      {isLoading ? (
        <Loading />
      ) : isError ? (
        <ErrorMessage />
      ) : (
        <div className="overflow-x-auto h-[95vh] flex flex-col justify-between">
          <table className="retro-table">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-green-500/40"
                >
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="retro-table-header">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row, index) => (
                <tr
                  key={row.id}
                  className={`retro-table-row ${
                    index % 2 === 0
                      ? "retro-table-row-even"
                      : "retro-table-row-odd"
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="retro-table-cell">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div>
            <Pagination table={table} />
          </div>
        </div>
      )}
    </>
  );
}
