import { FormProvider, useForm } from "react-hook-form";
import type { Invoice } from "../components/InvoiceList";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";
import { RHFSelect, type SelectOption } from "../components/ui/RHFSelect";
import { Textarea } from "../components/ui/textarea";
import { useNavigate, useParams } from "react-router-dom";
import axios, { type AxiosResponse } from "axios";
import { format } from "date-fns";
import { IoArrowBackCircle } from "react-icons/io5";
import { fetchCustomers, type Customer } from "./Dashboard";
import LineItemComp, { type LineItem } from "@/components/LineItemComp";
import { MdAddCircle } from "react-icons/md";
import classNames from "classnames";
import useColorScheme from "@/useColorScheme";

const isNewId = (id?: string) => id === "new";

const fetchInvoice = async (id?: string) => {
  if (isNewId(id)) return {} as Invoice;

  return await axios
    .get<any, AxiosResponse<Invoice>>(
      `http://localhost:5250/api/invoices/${id}`
    )
    .then((response) => response.data);
};

const createInvoice = async (invoice: Invoice) =>
  await axios.post("http://localhost:5250/api/invoices", invoice);

const updateInvoice = async (invoice: Invoice) => {
  console.log(invoice);
  await axios.put(`http://localhost:5250/api/invoices/${invoice.id}`, invoice);
};

enum Status {
  Pending = "Pending",
  Sent = "Sent",
  Paid = "Paid",
  Overdue = "Overdue",
}

export default function InvoicePage() {
  const [darkMode, _] = useColorScheme();
  const navigate = useNavigate();
  const { id } = useParams();

  const queryClient = useQueryClient();
  const {
    data: invoice,
    isPending: isInvoiceQueryPending,
    isError: isInvoiceQueryError,
  } = useQuery({ queryKey: ["invoice", id], queryFn: () => fetchInvoice(id) });

  const mutationCallback = useCallback((url: string) => {
    queryClient.invalidateQueries({ queryKey: ["invoice", id] });
    navigate(url);
  }, []);

  const createMutation = useMutation({
    mutationFn: (invoice: Invoice) => createInvoice(invoice),
    onSuccess: () =>
      mutationCallback(
        "/dashboard?toast=success&message=Successfully+created+invoice"
      ),
  });

  const updateMutation = useMutation({
    mutationFn: (invoice: Invoice) => updateInvoice(invoice),
    onSuccess: () =>
      mutationCallback(
        "/dashboard?toast=success&message=Successfully+updated+invoice"
      ),
  });

  const { data: customers } = useQuery({
    queryKey: ["customers"],
    queryFn: fetchCustomers,
  });

  const renderCustomerSelect = () => {
    if (!customers?.length) return;
    const customerOptions: SelectOption[] = customers.map(
      (customer: Customer) => {
        return { label: customer.name, value: customer.id };
      }
    );

    return (
      <div className="flex flex-col gap-2">
        <Label htmlFor="customerId">Customer</Label>
        <RHFSelect
          name="customerId"
          options={customerOptions}
          placeholder="Choose a customer"
        />
      </div>
    );
  };

  const renderStatusSelect = () => {
    const statusOptions: SelectOption[] = Object.keys(Status).map((key) => {
      return { label: key.toString(), value: key.toString() };
    });

    return (
      <div className="flex flex-col gap-2">
        <Label htmlFor="status">Status</Label>
        <RHFSelect
          name="status"
          options={statusOptions}
          placeholder="Choose a status"
        />
      </div>
    );
  };

  const methods = useForm<Invoice>({});

  useEffect(() => {
    if (invoice && (invoice.id || isNewId(id))) {
      const dueDateFormatted = invoice.dueDate
        ? format(invoice.dueDate, "yyyy-MM-dd")
        : undefined;

      methods.reset({
        id: invoice.id,
        amountCents: invoice.amountCents,
        description: invoice.description,
        customerId: invoice.customerId,
        dueDate: dueDateFormatted,
        publicId: invoice.publicId,
        status: invoice.status,
        lineItems: invoice.lineItems || [],
      });
    }
  }, [invoice, methods, id]);

  if (!isNewId(id) && isInvoiceQueryError) return <div>An error occurred.</div>;
  if (!isNewId(id) && isInvoiceQueryPending) return <div>Loading...</div>;

  const submitInvoice = (data: Invoice) => {
    console.log("submitting invoice: ", data);
    if (isNewId(id)) {
      createMutation.mutate(data);
      return;
    } else if (id) {
      updateMutation.mutate(data);
    }
  };

  return (
    <div
      className={classNames(
        "flex flex-col gap-5 p-5 h-full",
        { "bg-black": darkMode },
        { "bg-white": !darkMode },
        { "text-white": darkMode },
        { "text-black": !darkMode }
      )}
    >
      <div className="flex justify-between items-center w-full mb-6">
        <IoArrowBackCircle
          className="cursor-pointer text-[2em]"
          onClick={() => navigate(-1)}
        />
        <div className="text-[3em] font-bold text-gray-800 flex-grow text-center">
          {invoice?.publicId}
        </div>
      </div>

      <FormProvider {...methods}>
        <form
          key={invoice?.id}
          className="flex flex-col gap-7"
          onSubmit={methods.handleSubmit(submitInvoice)}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              type="number"
              id="amount"
              placeholder="Amount"
              {...methods.register("amountCents")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="dueDate">Due Date</Label>
            <Input
              type="date"
              id="dueDate"
              placeholder="Due Date"
              {...methods.register("dueDate")}
            />
          </div>
          {renderCustomerSelect()}
          {renderStatusSelect()}
          <div className="flex flex-col gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Description"
              {...methods.register("description")}
            />
          </div>
          <div className="flex flex-col gap-5">
            <div></div>
            <Button
              className="cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                if (!invoice) return;
                if (invoice.lineItems) {
                  invoice.lineItems.push({} as LineItem);
                } else {
                  invoice.lineItems = [{} as LineItem];
                }
              }}
            >
              <MdAddCircle />
            </Button>
            {invoice?.lineItems?.map((item, index) => {
              return <LineItemComp key={index} {...item} />;
            })}
          </div>
          <Button type="submit" className="cursor-pointer">
            Save
          </Button>
        </form>
      </FormProvider>
    </div>
  );
}
