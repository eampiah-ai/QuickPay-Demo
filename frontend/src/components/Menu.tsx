import type { JSX } from "react";
import { MdAddCircle } from "react-icons/md";

interface MenuItem {
  text: string;
  href: string;
  icon: JSX.Element;
}

const menuItems: MenuItem[] = [
  {
    text: "Dashboard",
    href: "/dashboard",
    icon: <MdAddCircle />,
  },
];

export default function Menu() {
  return (
    <div className="p-5 flex flex-col">
      <div className="text-xs">Home</div>
      {menuItems.map((item) => {
        return (
          <div className="flex flex-row gap-2 items-center">
            <div></div>
            {item.icon}
            <div>{item.text}</div>
          </div>
        );
      })}
    </div>
  );
}
