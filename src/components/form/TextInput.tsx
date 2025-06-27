import React, { useCallback } from "react";
import { TextInputProps, commonStyles } from "./types.ts";

const TextInput: React.FC<TextInputProps> = ({
  id,
  value,
  onChange,
  type,
  hint,
  style,
}) => {
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  }, [onChange]);

  return (
    <input
      type={type}
      id={id}
      value={value}
      onChange={handleInputChange}
      placeholder={hint}
      style={{ ...commonStyles.input, ...style }}
    />
  );
};

export default TextInput; 