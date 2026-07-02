import { useState } from "react";
import { vnd } from "../../constants";

// Ô nhập số tiền: khi không focus (hoặc readOnly) hiện định dạng dễ đọc kiểu
// "605.000.000 đ"; khi đang gõ hiện số thô để không bị nhảy con trỏ.
export default function MoneyInput({ value, onChange, readOnly, placeholder, style }) {
  const [focused, setFocused] = useState(false);
  const hasValue = value !== "" && value !== null && value !== undefined;
  const display = !readOnly && focused ? (hasValue ? String(value) : "") : (hasValue ? vnd(value) : "");

  return (
    <input
      type="text"
      inputMode="numeric"
      readOnly={readOnly}
      placeholder={placeholder}
      style={{ ...style, background: readOnly ? "#F6F4EA" : style?.background }}
      value={display}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(e) => {
        if (readOnly) return;
        const digits = e.target.value.replace(/[^\d]/g, "");
        onChange(digits === "" ? "" : Number(digits));
      }}
    />
  );
}
