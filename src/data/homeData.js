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
  { name: 'Car cleaning', description: 'Find a local car wash', icon: Sparkles },
]