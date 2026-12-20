import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import FormField from './FormField'

export default function PasswordField({ name = 'password', label = 'Password', ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      name={name}
      label={label}
      type={visible ? 'text' : 'password'}
      autoComplete={props.autoComplete || (name === 'confirmPassword' ? 'new-password' : 'current-password')}
      endAdornment={(
        <button
          className="password-toggle"
          type="button"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      )}
    />
  )
}
