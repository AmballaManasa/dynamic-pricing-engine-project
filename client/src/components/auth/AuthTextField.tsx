import TextField, { type TextFieldProps } from '@mui/material/TextField'

type AuthTextFieldProps = TextFieldProps

export function AuthTextField(props: AuthTextFieldProps) {
  return (
    <TextField
      fullWidth
      margin="normal"
      variant="outlined"
      className="[&_.MuiOutlinedInput-root]:rounded-lg"
      {...props}
    />
  )
}
