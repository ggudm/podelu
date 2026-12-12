import type { ComponentProps } from 'react'
import { ChevronDown } from './icons'
import s from './fields.module.css'

export function SelectField(props:ComponentProps<'select'>) {
  return <span className={s.select}>
    <select {...props}/>
    <ChevronDown aria-hidden="true" size={18}/>
  </span>
}
