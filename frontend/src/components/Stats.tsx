import { useQuery } from "@tanstack/react-query";
import axios, { type AxiosResponse } from "axios";
import { decimalFormatter } from "./InvoiceList";
import useColorScheme from "@/useColorScheme";
import classNames from "classnames";

interface DashCardProps {
  title: string;
  value: number;
  commentLine1?: string;
  isMonetaryValue?: boolean;
}

const fetchStats = async () =>
  await axios
    .get<any, AxiosResponse<DashCardProps[]>>("http://localhost:5250/api/stats")
    .then((response) => response.data);

export default function Stats() {
  const { data, status } = useQuery({
    queryKey: ["stats"],
    queryFn: fetchStats,
  });

  const [darkMode, _] = useColorScheme();

  const makeDashCard = (card: DashCardProps) => {
    return (
      <div
        key={`stats-card-${card.title}`}
        className={classNames(
          "flex flex-col border border-solid rounded-md p-5 gap-5 m-5 min-w-[10vw] w-[10vw]",
          { "border-black": !darkMode },
          { "border-white": darkMode }
        )}
      >
        <p className={classNames("text-sm", { "text-white/50": darkMode })}>
          {card.title}
        </p>
        <h1 className="text-[1em] md:text-[1.5em]">
          {card.isMonetaryValue
            ? `$${decimalFormatter.format(card.value / 100)}`
            : card.value}
        </h1>
        <p className="text-sm">{card.commentLine1}</p>
      </div>
    );
  };

  if (status !== "success") {
    return <div>Loading stats...</div>;
  }
  return (
    <div>
      <h1 className="text-[3em] p-5">Statistics</h1>
      <div className="flex flex-row flex-wrap">{data?.map(makeDashCard)}</div>
    </div>
  );
}
