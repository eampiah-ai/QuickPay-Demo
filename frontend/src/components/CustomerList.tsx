import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { useQuery } from "@tanstack/react-query";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { MdAddCircle } from "react-icons/md";
import axios, { type AxiosResponse } from "axios";
import classNames from "classnames";
import useColorScheme from "@/useColorScheme";
import { fetchCustomers, type Customer } from "@/pages/Dashboard";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal } from "lucide-react";

export default function CustomerList() {
  const navigate = useNavigate();
  const [darkMode, _] = useColorScheme();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["customers"],
    queryFn: fetchCustomers,
    initialData: [],
    staleTime: 0,
  });

  const deleteCustomer = (customerId: string) =>
    axios
      .delete(`http://localhost:5250/api/customers/${customerId}`)
      .then(() => refetch());

  const makePayment = async (customerId: string) => {
    const url = await axios
      .get<any, AxiosResponse<string>>(
        `http://localhost:5250/api/payments/${customerId}/create-checkout-session`
      )
      .then((response) => response.data);
    window.location.href = url;
  };

  const columns: ColumnDef<Customer>[] = [
    { accessorKey: "name", header: "Name" },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "createdAt",
      header: "Customer since",
      cell: ({ row }) => {
        const dateValue: string = row.getValue("createdAt");
        if (!dateValue) {
          return "N/A";
        }

        return (
          <div className="font-medium">{format(dateValue, "MMM dd, yyyy")}</div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const customer = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigate(`/customers/${customer.id}`)}
              >
                View Customer details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => deleteCustomer(customer.id)}>
                Delete
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable<Customer>({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  if (isPending) return <div>Loading...</div>;
  if (isError) return <div>An error occurred.</div>;

  return (
    <div className="p-5">
      <div className="flex flex-row items-center gap-5">
        <h1 className="text-[3em]">Customers</h1>
        <Button
          className="cursor-pointer"
          onClick={() => navigate("/customers/new")}
        >
          <MdAddCircle />
          New
        </Button>
      </div>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead
                    key={header.id}
                    className={classNames({ "text-white": darkMode })}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
