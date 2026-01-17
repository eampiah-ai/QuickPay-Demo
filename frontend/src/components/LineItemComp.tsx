import classNames from "classnames";
import { decimalFormatter } from "./InvoiceList";
import useColorScheme from "@/useColorScheme";
import { useForm } from "react-hook-form";

export interface LineItem {
  title: string;
  description: string;
  amountCents: number;
}

export default function LineItemComp({
  title,
  description,
  amountCents,
}: LineItem) {
  const [darkMode, _] = useColorScheme();
  const methods = useForm<LineItem>({
    defaultValues: {
      title,
      description,
      amountCents: parseFloat(decimalFormatter.format(amountCents / 100)),
    },
  });
  return (
    <div className="flex flex-row gap-5">
      <div className="flex flex-col gap-2 max-w-[50%] w-[40%]">
        <input className="text-xl" {...methods.register("title")} />
        <input
          className={classNames(
            "text-sm ",
            { "text-black/50": !darkMode },
            { "text-white/50": darkMode }
          )}
          {...methods.register("description")}
        />
      </div>
      <input type="number" {...methods.register("amountCents")} />
    </div>
  );
}
