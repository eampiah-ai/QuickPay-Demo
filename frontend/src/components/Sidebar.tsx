import Menu from "./Menu";

export default function Sidebar() {
  return (
    <div className="flex flex-col">
      <div className="font-w-bold p-5 text-center">QuickPay demo</div>
      <hr className="w-full black-700" />
      <Menu />
    </div>
  );
}
