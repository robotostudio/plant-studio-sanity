import {PresentationIcon} from '@sanity/icons'
import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * Page builder block: a call to action dressed up as a slide from a 2003
 * presentation, with WordArt heading, fly-in bullets and a slide footer.
 */
export const retroCta = defineType({
  name: 'retroCta',
  title: 'Retro Slide CTA',
  type: 'object',
  icon: PresentationIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subheading',
      title: 'Subheading',
      type: 'string',
    }),
    defineField({
      name: 'bullets',
      title: 'Bullet points',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'button',
      type: 'button',
    }),
    defineField({
      name: 'footer',
      title: 'Slide footer',
      type: 'string',
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare({title}) {
      return {title: title || 'Untitled slide', subtitle: 'Retro Slide CTA'}
    },
  },
})
