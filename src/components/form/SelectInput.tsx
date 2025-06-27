import React, { useState, useRef, useEffect, useCallback } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import { SelectInputProps, commonStyles } from "./types.ts";

const SelectInput: React.FC<SelectInputProps> = ({
  id,
  value,
  onChange,
  options,
  multiple,
  hint,
  style,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOptionClick = useCallback((optionValue: string) => {
    const newValue = multiple
      ? Array.isArray(value) && value.includes(optionValue)
        ? value.filter((v) => v !== optionValue)
        : [...(Array.isArray(value) ? value : []), optionValue]
      : optionValue;
    onChange(newValue);
    if (!multiple) setIsOpen(false);
  }, [onChange, multiple, value]);

  return (
    <div style={{ position: "relative" }} ref={ref}>
      <div 
        style={{ ...commonStyles.input, ...style }} 
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>
          {value && value.length > 0
            ? multiple
              ? Array.isArray(value) 
                ? value.map((v) => options.find((o) => o.value === v)?.label).join(", ")
                : ""
              : options.find((o) => o.value === value)?.label
            : hint}
        </span>
        {isOpen ? <FiChevronUp /> : <FiChevronDown />}
      </div>
      {isOpen && (
        <div style={commonStyles.dropdown}>
          {options.map((option) => (
            <div
              key={option.value}
              style={commonStyles.option}
              onClick={() => handleOptionClick(option.value)}
            >
              {multiple && (
                <input
                  type="checkbox"
                  checked={Array.isArray(value) && value.includes(option.value)}
                  onChange={() => {}}
                  style={commonStyles.checkbox}
                />
              )}
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SelectInput; 