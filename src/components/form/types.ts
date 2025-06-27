import { CSSProperties } from 'react';

// Base interface for all input types
export interface BaseInputProps {
  id: string;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  required?: boolean;
  hint?: string;
  error?: string;
  style?: CSSProperties;
}

// Specific interfaces for each input type
export interface SelectInputProps extends BaseInputProps {
  options: Array<{ value: string; label: string }>;
  multiple?: boolean;
}

export interface PasswordInputProps extends BaseInputProps {
  showPassword: boolean;
  onTogglePassword: () => void;
}

export interface TextInputProps extends BaseInputProps {
  type: 'text' | 'email' | 'number';
}

// Main FormInput props interface
export interface FormInputProps extends BaseInputProps {
  label: string;
  type: string;
  options?: Array<{ value: string; label: string }>;
  multiple?: boolean;
}

// Common styles
export const commonStyles = {
  input: {
    width: "100%",
    height: "52px",
    padding: "0 16px",
    borderRadius: "8px",
    border: "1px solid #efefef",
    boxSizing: "border-box" as const,
    fontFamily: "Inter, sans-serif",
    fontSize: "16px",
    fontWeight: "400",
    color: "#606060",
    backgroundColor: "#f2f2f2",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdown: {
    position: "absolute" as const,
    top: "100%",
    left: 0,
    width: "100%",
    maxHeight: "200px",
    overflowY: "auto" as const,
    backgroundColor: "#ffffff",
    border: "1px solid #efefef",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
    zIndex: 1000,
  },
  option: {
    padding: "8px 16px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  checkbox: {
    marginRight: "8px",
  },
}; 