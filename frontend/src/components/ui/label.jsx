import React from 'react'

export default function Label({htmlFor, classname, children}) {
  return (
    <label htmlFor={htmlFor} className={classname}>{children}</label>
  )
}
