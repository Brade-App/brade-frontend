import React, { useCallback } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { PasswordInputProps, commonStyles } from "./types.ts";

const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  value,
  onChange,
  showPassword,
  onTogglePassword,
  hint,
  style,
}) => {
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  }, [onChange]);

  return (
    <div style={{ position: "relative" }}>
      <input
        type={showPassword ? "text" : "password"}
        id={id}
        value={value}
        onChange={handleInputChange}
        placeholder={hint}
        style={{
          ...commonStyles.input,
          paddingRight: "40px",
          ...style,
        }}
      />
      <button
        type="button"
        onClick={onTogglePassword}
        style={{
          position: "absolute",
          right: "16px",
          top: "50%",
          transform: "translateY(-50%)",
          background: "none",
          border: "none",
          cursor: "pointer",
        }}
      >
        {showPassword ? <FiEyeOff /> : <FiEye />}
      </button>
    </div>
  );
};

export default PasswordInput; 