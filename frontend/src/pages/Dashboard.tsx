import Sidebar from "@/components/Sidebar";
import InvoiceList from "../components/InvoiceList";
import Stats from "@/components/Stats";
import useColorScheme from "@/useColorScheme";
import classNames from "classnames";
import { useSearchParams } from "react-router-dom";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import axios, { type AxiosResponse } from "axios";
import CustomerList from "@/components/CustomerList";

export const fetchCustomers = async () =>
  await axios
    .get<any, AxiosResponse<Customer[]>>("http://localhost:5250/api/customers")
    .then((response) => response.data);

export interface Customer {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

export default function Dashboard() {
  var [darkMode, _] = useColorScheme();
  const queryClient = useQueryClient();

  const [searchParams, setSearchParams] = useSearchParams();
  const toastType = searchParams.get("toast");
  const message = searchParams.get("message");
  const didShowToast = useRef(false);

  useEffect(() => {
    if (didShowToast.current) return;
    if (toastType && message) {
      didShowToast.current = true;
      switch (toastType) {
        case "success":
          toast.success(message);
          break;
        case "error":
          toast.error(message);
          break;
        default:
          toast(message);
          break;
      }
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete("toast");
      newSearchParams.delete("message");

      setSearchParams(newSearchParams, { replace: true });
    }
  }, [toastType, message]);

  return (
    <div
      className={classNames(
        "flex flex-row gap-2",
        { "bg-black": darkMode },
        { "bg-white": !darkMode },
        { "text-white": darkMode },
        { "text-black": !darkMode }
      )}
    >
      <div className="border border-solid rounded-sm 1px w-[20vw]">
        <Sidebar />
      </div>
      <div className="flex flex-col p-5">
        <Stats />
        <InvoiceList />
        <CustomerList />
      </div>
    </div>
  );
}
