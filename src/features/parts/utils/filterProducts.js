import { matchesSearchText } from '../../../utils/searchText'

export function filterProducts(products, { search, filters, sort }) {
  const filtered = products.filter((product) => {
    const matchesSearch = !search.trim() || matchesSearchText(`${product.name} ${product.brand} ${product.category} ${product.description}`, search)
    const matchesCategory = !filters.category || product.category === filters.category
    const matchesBrand = !filters.brand || product.brand === filters.brand
    const matchesMin = filters.minPrice === '' || product.price >= Number(filters.minPrice)
    const matchesMax = filters.maxPrice === '' || product.price <= Number(filters.maxPrice)
    const matchesStock = !filters.inStock || product.stock > 0
    return matchesSearch && matchesCategory && matchesBrand && matchesMin && matchesMax && matchesStock
  })

  return filtered.sort((first, second) => {
    if (sort === 'price-low') return first.price - second.price
    if (sort === 'price-high') return second.price - first.price
    if (sort === 'newest') return second.createdAt.localeCompare(first.createdAt)
    return Number(second.featured) - Number(first.featured) || first.name.localeCompare(second.name)
  })
}
