import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

interface Column<T> {
  header: string;
  accessorKey: keyof T;
  cell?: (data: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  onAddClick?: () => void;
  addButtonText?: string;
  totalRow?: T;
}

export function DataTable<T>({
  columns,
  data,
  onRowClick,
  onAddClick,
  addButtonText = "Add",
  totalRow,
}: DataTableProps<T>) {
  return (
    <div>
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.header as string}>{column.header}</TableHead>
              ))}
              {onRowClick && <TableHead className="w-16"></TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row, i) => (
              <TableRow 
                key={i}
                className={onRowClick ? "cursor-pointer hover:bg-gray-50" : ""}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {columns.map((column) => (
                  <TableCell key={column.accessorKey as string}>
                    {column.cell 
                      ? column.cell(row)
                      : String(row[column.accessorKey] || '')}
                  </TableCell>
                ))}
                {onRowClick && (
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">Edit</Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {totalRow && (
              <TableRow className="bg-gray-50 font-medium">
                {columns.map((column, i) => (
                  <TableCell key={`total-${i}`}>
                    {column.cell 
                      ? column.cell(totalRow)
                      : String(totalRow[column.accessorKey] || '')}
                  </TableCell>
                ))}
                {onRowClick && <TableCell />}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {onAddClick && (
        <div className="mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onAddClick}
            className="text-gray-700"
          >
            <PlusIcon className="h-4 w-4 mr-2" />
            {addButtonText}
          </Button>
        </div>
      )}
    </div>
  );
}
