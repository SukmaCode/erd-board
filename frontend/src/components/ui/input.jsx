import React from 'react';

export default function Input({
  type = 'text',
  id,
  name,
  placeholder,
  required = false,
  onchange,
  classname,
  ...props
}) {
  return (
    <input
      type={type}
      id={id}
      name={name}
      placeholder={placeholder}
      required={required}
      onChange={onchange}
      className={` ${classname} p-2 rounded-sm border border-border`}
      {...props}
    />
  );
}
