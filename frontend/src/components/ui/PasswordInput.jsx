import { useState } from "react";
import Input from "./Input";

// Password box with a Show / Hide button inside the field.
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className="pr-16" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute right-3 top-8 flex h-11 items-center text-xs font-semibold text-brand-700 hover:text-brand-900"
        style={{ top: "1.65rem" }}
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}
