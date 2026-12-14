import { useState } from "react";
import Input from "./Input";

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Input {...props} type={visible ? "text" : "password"} />
      <label className="inline-flex min-h-[24px] cursor-pointer items-center gap-2 text-[14px] text-[#6E6E73]">
        <input
          type="checkbox"
          checked={visible}
          onChange={() => setVisible(!visible)}
          className="h-4 w-4 accent-[#0071E3]"
        />
        Show password
      </label>
    </div>
  );
}
