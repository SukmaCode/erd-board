import React from 'react'
export default function Button({ className, type = "button", children, ...props }) {
    return (
        <button className={`w-full rounded-sm p-2 ${className}`} type={type} {...props}>
            {children}
        </button>
    );
}
