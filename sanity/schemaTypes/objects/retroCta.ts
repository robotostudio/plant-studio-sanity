import {PresentationIcon} from '@sanity/icons'
import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * Page builder block: a call to action dressed up as a slide from a 2003
 * office presentation, with bullet points, clip-art gradients and a button.
 */
export const retroCta = defineType({
  name: 'retroCta',
  title: 'Retro Slide CTA',
  type: 'object',
  icon: PresentationIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Slide title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subheading',
      title: 'Subtitle',
      type: 'string',
    }),
    defineField({
      name: 'bullets',
      title: 'Bullet points',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: 'button',
      type: 'button',
    }),
    defineField({
      name: 'footer',
      title: 'Slide footer',
      type: 'string',
      description: 'Small text at the bottom of the slide, next to the slide number.',
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare({title}) {
      return {title: title || 'Untitled slide', subtitle: 'Retro Slide CTA'}
    },
  },
})
