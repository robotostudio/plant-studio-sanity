import {CommentIcon, StarIcon} from '@sanity/icons'
import {defineArrayMember, defineField, defineType} from 'sanity'

import {StarRatingInput} from '../../components/StarRatingInput'

/**
 * Page builder block: a sliding carousel of customer reviews, each with a
 * star rating from 0.5 to 5 in half-star steps.
 */
export const reviewCarousel = defineType({
  name: 'reviewCarousel',
  title: 'Review Carousel',
  type: 'object',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
    }),
    defineField({
      name: 'subheading',
      title: 'Subheading',
      type: 'string',
    }),
    defineField({
      name: 'reviews',
      title: 'Reviews',
      type: 'array',
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: 'review',
          title: 'Review',
          type: 'object',
          icon: StarIcon,
          fields: [
            defineField({
              name: 'rating',
              title: 'Rating',
              type: 'number',
              description: 'Click the left half of a star for a half star.',
              components: {input: StarRatingInput},
              validation: (rule) =>
                rule
                  .required()
                  .min(0.5)
                  .max(5)
                  .custom((value) =>
                    value === undefined || Number.isInteger(value * 2)
                      ? true
                      : 'Use half-star steps, such as 3.5',
                  ),
            }),
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'quote',
              title: 'Review',
              type: 'text',
              rows: 4,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'author',
              title: 'Author',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'role',
              title: 'Role or company',
              type: 'string',
            }),
          ],
          preview: {
            select: {title: 'title', author: 'author', rating: 'rating'},
            prepare({title, author, rating}) {
              const r = typeof rating === 'number' ? rating : 0
              const stars = '★'.repeat(Math.floor(r)) + (r % 1 ? '½' : '')
              return {
                title: title || 'Untitled review',
                subtitle: [stars ? `${stars} ${r}/5` : 'No rating', author]
                  .filter(Boolean)
                  .join(' · '),
              }
            },
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading', reviews: 'reviews'},
    prepare({title, reviews}) {
      const count = Array.isArray(reviews) ? reviews.length : 0
      return {
        title: title || 'Reviews',
        subtitle: `Review Carousel · ${count} ${count === 1 ? 'review' : 'reviews'}`,
      }
    },
  },
})
