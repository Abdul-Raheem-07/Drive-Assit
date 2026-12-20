import { providers } from './providers'

export const sampleAdminReviews = providers.flatMap((provider) => provider.reviews.map((review, index) => ({
  id: `review-${provider.id}-${index + 1}`,
  customer: review.author,
  providerId: provider.id,
  providerName: provider.name,
  rating: review.rating,
  comment: review.text.replace(/\. Sample review\.$/, ''),
  date: `2026-12-${String(8 + index).padStart(2, '0')}`,
  visible: true,
})))
