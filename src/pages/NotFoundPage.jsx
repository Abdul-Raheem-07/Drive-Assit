import { Link } from 'react-router-dom'
import Container from '../components/common/Container'

export default function NotFoundPage() {
  return (
    <Container className="not-found-page">
      <span className="not-found-code">404</span>
      <h1>This road ends here.</h1>
      <p>The page you are looking for may have moved or is not available.</p>
      <Link className="button button-primary" to="/">Back to home</Link>
    </Container>
  )
}