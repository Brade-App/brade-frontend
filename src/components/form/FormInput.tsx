import React, { useState } from "react";
import { FormInputProps } from "./types";
import SelectInput from "./SelectInput.tsx";
import PasswordInput from "./PasswordInput.tsx";
import TextInput from "./TextInput.tsx";

const FormInput: React.FC<FormInputProps> = ({
  label,
  type,
  id,
  value,
  onChange,
  required = false,
  hint = "",
  options = [],
  error = "",
  style = {},
  multiple = false,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const renderInput = () => {
    switch (type) {
      case 'select':
      case 'multiselect':
        return (
          <SelectInput
            id={id}
            value={value}
            onChange={onChange}
            options={options}
            multiple={type === 'multiselect'}
            hint={hint}
            style={style}
          />
        );
      case 'password':
        return (
          <PasswordInput
            id={id}
            value={value}
            onChange={onChange}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
            hint={hint}
            style={style}
          />
        );
      default:
        return (
          <TextInput
            id={id}
            value={value}
            onChange={onChange}
            type={type as 'text' | 'email' | 'number'}
            hint={hint}
            style={style}
          />
        );
    }
  };

  return (
    <div style={{ marginBottom: "15px", textAlign: "left" }}>
      <label
        htmlFor={id}
        style={{
          display: "block",
          marginBottom: "5px",
          fontWeight: "500",
          fontFamily: "Inter, sans-serif",
          fontSize: "16px",
          color: "#606060",
        }}
      >
        {label}
      </label>
      {renderInput()}
      {error && (
        <p style={{ margin: "5px 0 0", fontSize: "12px", color: "red" }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default FormInput;
