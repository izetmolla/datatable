import { type Table as TanstackTable, flexRender } from "@tanstack/react-table";
import type * as React from "react";

import { DataTablePagination } from "./data-table-pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCommonPinningStyles } from "../lib/data-table";
import { isColumnEditable, resolveCellEditorConfig } from "../lib/cell-editor";
import { DataTableEditableCell } from "./data-table-editable-cell";
import type { CellEditEvent } from "../types/data-table";
import { cn } from "../lib/utils";

interface DataTableProps<TData> extends React.ComponentProps<"div"> {
  table: TanstackTable<TData>;
  actionBar?: React.ReactNode;
  tableId?: string;
  tableName?: string;
  onCellEdit?: (event: CellEditEvent<TData>) => void;
}
import type { RowData } from '@tanstack/react-table';
// import { DataTableProvider } from "./data-table-provider";

declare module '@tanstack/react-table' {
  // Generics required by tanstack's ColumnMeta signature.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    className?: string
  }
}


export function DataTableContent<TData>({
  table,
  actionBar,
  tableId,
  tableName,
  onCellEdit,
  children,
  className,
  ...props
}: DataTableProps<TData>) {
  return (
    <div
      className={cn("flex w-full flex-col gap-2.5 overflow-auto", className)}
      {...props}
    >
      {children}
      <div className="overflow-x-auto rounded-md border">
        <Table className="border-separate border-spacing-0 [&_td]:border-b [&_td]:border-border [&_th]:border-b [&_th]:border-border">
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    style={header.column.getIsPinned() ? {
                      ...getCommonPinningStyles({
                        column: header.column,
                        withBorder: true,
                        layer: "header",
                      }),
                    } : {}}
                    className={cn(
                      header.column.columnDef.meta?.className ?? "",
                      header.column.getIsPinned() && "bg-background",
                    )}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="group/row"
                >
                  {row.getVisibleCells().map((cell) => {
                    const editorConfig =
                      onCellEdit &&
                      isColumnEditable(cell.column.id, cell.column.columnDef.meta)
                        ? resolveCellEditorConfig(cell.column.columnDef.meta)
                        : null;
                    const isPinned = Boolean(cell.column.getIsPinned());

                    return (
                    <TableCell
                      key={cell.id}
                      style={{
                        ...getCommonPinningStyles({
                          column: cell.column,
                          withBorder: isPinned,
                        }),
                      }}
                      className={cn(
                        cell.column.columnDef.meta?.className ?? "",
                        isPinned &&
                          "bg-background group-hover/row:bg-muted/50 group-data-[state=selected]/row:bg-muted",
                        editorConfig && "p-0",
                      )}
                    >
                      {editorConfig ? (
                        <DataTableEditableCell
                          cell={cell}
                          editor={editorConfig}
                          displayContent={flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                          onCommit={(value) => {
                            if (!onCellEdit) return;
                            onCellEdit({
                              tableId,
                              tableName,
                              rowId: row.id,
                              columnId: cell.column.id,
                              value,
                              previousValue: cell.getValue(),
                              row: row.original,
                            });
                          }}
                        />
                      ) : (
                        flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )
                      )}
                    </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={table.getAllColumns().length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col gap-2.5">
        <DataTablePagination table={table} />
        {actionBar &&
          table.getFilteredSelectedRowModel().rows.length > 0 &&
          actionBar}
      </div>
    </div>
  );
}
