import {CommentIcon} from '@sanity/icons'
import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * Page builder block: a sliding carousel of reviews with star ratings.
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
      of: [defineArrayMember({type: 'review'})],
      validation: (rule) => rule.required().min(1),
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
