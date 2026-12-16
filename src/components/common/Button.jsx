import { Link } from 'react-router-dom'

export default function Button({
  to,
  variant = 'primary',
  className = '',
  children,
  ...props
}) {
  const Element = to ? Link : 'button'

  return (
    <Element
      className={`button button-${variant} ${className}`.trim()}
      {...(to ? { to } : {})}
      {...props}
    >
      {children}
    </Element>
  )
}