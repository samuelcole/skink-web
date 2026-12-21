import type { ReactNode } from "react";
import { Mark } from "./mark";

export function Traffic() {
  return (
    <span className="traffic" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

/** A Skink window: title bar, address and whatever the page shows. */
export function AppWindow({
  address,
  children,
}: {
  address: string;
  children: ReactNode;
}) {
  return (
    <div className="window">
      <div className="bar">
        <Traffic />
        <Mark size={25} />
        <span className="address">{address}</span>
      </div>
      {children}
    </div>
  );
}
