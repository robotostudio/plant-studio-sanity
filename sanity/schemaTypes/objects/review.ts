import {StarIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'

import {StarRatingInput} from '../../components/StarRatingInput'

/**
 * One review in the Review Carousel block. The rating uses a star picker
 * that takes 0.5 to 5 stars in half-star steps.
 */
export const review = defineType({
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
      initialValue: 5,
      validation: (rule) =>
        rule
          .required()
          .min(0.5)
          .max(5)
          .custom((value) =>
            typeof value !== 'number' || Number.isInteger(value * 2)
              ? true
              : 'Use half-star steps, such as 3.5 or 4',
          ),
    }),
    defineField({
      name: 'title',
      title: 'Review title',
      type: 'string',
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
    select: {title: 'title', quote: 'quote', author: 'author', rating: 'rating'},
    prepare({title, quote, author, rating}) {
      const stars = typeof rating === 'number' ? `${rating}★` : 'No rating'
      return {
        title: title || quote || 'Untitled review',
        subtitle: [stars, author].filter(Boolean).join(' · '),
      }
    },
  },
})
