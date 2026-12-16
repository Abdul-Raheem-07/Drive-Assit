import { Route, Routes } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
import HomePage from '../pages/HomePage'
import NotFoundPage from '../pages/NotFoundPage'
import Container from '../components/common/Container'

const placeholderPages = {
  parts: {
    title: 'Spare parts',
    description: 'The parts marketplace is being built by the Drive Assist team. Featured items on the homepage are layout previews only.',
  },
  services: {
    title: 'Automotive services',
    description: 'Service discovery and booking are coming soon. This page is a placeholder for the services team.',
  },
  compare: {
    title: 'Compare cars',
    description: 'Vehicle comparison is coming soon. The comparison experience will be added by the relevant project team.',
  },
  login: {
    title: 'Welcome back',
    description: 'Sign-in functionality is not part of this frontend foundation phase.',
  },
  register: {
    title: 'Create your account',
    description: 'Registration functionality is not part of this frontend foundation phase.',
  },
}

function PlaceholderPage({ title, description }) {
  return (
    <Container className="placeholder-page">
      <p className="eyebrow">Drive Assist</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </Container>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        {Object.entries(placeholderPages).map(([path, page]) => (
          <Route key={path} path={path} element={<PlaceholderPage {...page} />} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}