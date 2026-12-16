import {
  BatteryCharging,
  Brush,
  CarFront,
  Disc3,
  Sparkles,
  Truck,
} from 'lucide-react'

export const serviceCategories = [
  { name: 'EV charging', description: 'Find a nearby charging point', icon: BatteryCharging },
  { name: 'Towing', description: 'Help when you need it most', icon: Truck },
  { name: 'Tyre repair', description: 'Get back on the road', icon: Disc3 },
  { name: 'Car inspection', description: 'Book a vehicle check', icon: CarFront },
  { name: 'Car detailing', description: 'Give your car some care', icon: Brush },
  { name: 'Cleaning', description: 'Find a local car wash', icon: Sparkles },
]

export const featuredParts = [
  {
    name: 'Brake pad set',
    type: 'Braking',
    image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=720&q=80',
  },
  {
    name: 'Engine air filter',
    type: 'Engine',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=720&q=80',
  },
  {
    name: 'LED headlight kit',
    type: 'Lighting',
    image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=720&q=80',
  },
  {
    name: 'All-season tyre',
    type: 'Wheels & tyres',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=720&q=80',
  },
]

export const featuredProviders = [
  { name: 'Service provider placeholder', category: 'Vehicle inspection', initials: 'SP' },
  { name: 'Service provider placeholder', category: 'Tyre repair', initials: 'SP' },
  { name: 'Service provider placeholder', category: 'EV charging', initials: 'SP' },
]