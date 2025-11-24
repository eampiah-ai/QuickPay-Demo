import { FormProvider, useForm } from "react-hook-form";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Label } from "../components/ui/label";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios, { type AxiosResponse } from "axios";
import { IoArrowBackCircle } from "react-icons/io5";
import type { Customer } from "./Dashboard";

const isNewId = (id?: string) => id === "new";

const fetchCustomer = async (id?: string) => {
  if (isNewId(id)) return {} as Customer;

  return await axios
    .get<any, AxiosResponse<Customer>>(
      `http://localhost:5250/api/customers/${id}`
    )
    .then((response) => response.data);
};

const createCustomer = async (customer: Customer) =>
  await axios.post("http://localhost:5250/api/customers", customer);

const updateCustomer = async (customer: Customer) =>
  await axios.put(
    `http://localhost:5250/api/customers/${customer.id}`,
    customer
  );

export default function CustomerPage() {
  const methods = useForm<Customer>();
  const navigate = useNavigate();
  const { id } = useParams();

  const queryClient = useQueryClient();
  const {
    data: customer,
    isPending: isCustomerQueryPending,
    isError: isCustomerQueryError,
  } = useQuery({
    queryKey: ["customer", id],
    queryFn: () => fetchCustomer(id),
  });

  const mutationCallback = useCallback((url: string) => {
    queryClient.invalidateQueries({ queryKey: ["customer", id] });
    navigate(url);
  }, []);

  const createMutation = useMutation({
    mutationFn: (customer: Customer) => createCustomer(customer),
    onSuccess: () =>
      mutationCallback(
        "/dashboard?toast=success&message=Successfully+created+customer"
      ),
  });

  const updateMutation = useMutation({
    mutationFn: (customer: Customer) => updateCustomer(customer),
    onSuccess: () =>
      mutationCallback(
        "/dashboard?toast=success&message=Successfully+updated+customer"
      ),
  });

  // set default values on fetch
  useEffect(() => {
    if (!customer?.id) return;
    methods.reset({
      id: customer.id,
      name: customer.name,
      email: customer.email,
    });
  }, [customer]);

  if (!isNewId(id) && isCustomerQueryPending) return <div>Loading...</div>;
  if (!isNewId(id) && isCustomerQueryError)
    return <div>An error occurred.</div>;

  const submitCustomer = (data: Customer) => {
    if (isNewId(id)) {
      createMutation.mutate(data);
      return;
    } else if (id) {
      updateMutation.mutate(data);
    }
  };

  return (
    <div className="flex flex-col gap-5 p-5">
      <div className="flex justify-between items-center w-full mb-6">
        <IoArrowBackCircle
          className="cursor-pointer text-[2em]"
          onClick={() => navigate(-1)}
        />
      </div>
      <FormProvider {...methods}>
        <form
          className="flex flex-col gap-7"
          onSubmit={methods.handleSubmit(submitCustomer)}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="Name">Name</Label>
            <Input
              type="text"
              id="name"
              placeholder="Name"
              {...methods.register("name")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              type="email"
              id="email"
              placeholder="Email"
              {...methods.register("email")}
            />
          </div>
          <Button type="submit" className="cursor-pointer">
            Save
          </Button>
        </form>
      </FormProvider>
    </div>
  );
}
