import { ChangeEvent } from 'react'
import { TChangeEventCheckBox } from 'src/components/checkbox'
import { TChangeEventSwitch } from 'src/components/switch'

export interface IObject {
  [key: string | number]: any
}
export interface IOption {
  [key: string | number]: any
}

export type TChangeEvent =
  | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  | TChangeEventCheckBox
  | TChangeEventSwitch

export type TChangeEventSelect =
  | string
  | number
  | null
  | (string | number)[]
  | IOption
  | IOption[]
