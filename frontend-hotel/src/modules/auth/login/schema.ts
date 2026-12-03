import { object, string } from 'yup'

export const formDataSchema = object().shape({
  username: string()
    .required('This field is required.'),
  password: string()
    .required('This field is required.')
})
