import {TrendUpwardIcon} from '@sanity/icons'
import {defineArrayMember, defineField, defineType} from 'sanity'

/**
 * Stock Ticker singleton: the holdings shown in the scrolling ticker strip
 * pinned to the bottom of every page.
 */
export const stockTicker = defineType({
  name: 'stockTicker',
  title: 'Stock Ticker',
  type: 'document',
  icon: TrendUpwardIcon,
  fields: [
    defineField({
      name: 'enabled',
      title: 'Show the ticker',
      description: 'Turn off to hide the ticker strip on every page.',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'holdings',
      title: 'Holdings',
      description: 'Each stock in the ticker, with how many shares you hold and what you paid.',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'holding',
          title: 'Holding',
          type: 'object',
          fields: [
            defineField({
              name: 'symbol',
              title: 'Stock symbol',
              description: 'The ticker symbol, such as NVDA or AAPL.',
              type: 'string',
              validation: (rule) =>
                rule
                  .required()
                  .regex(/^[A-Z][A-Z0-9.-]{0,9}$/, {name: 'stock symbol'})
                  .error('Use the capital-letter symbol, such as NVDA'),
            }),
            defineField({
              name: 'shares',
              title: 'Shares held',
              type: 'number',
              validation: (rule) => rule.required().positive(),
            }),
            defineField({
              name: 'costPerShare',
              title: 'Average price paid per share (USD)',
              type: 'number',
              validation: (rule) => rule.required().positive(),
            }),
          ],
          preview: {
            select: {symbol: 'symbol', shares: 'shares', cost: 'costPerShare'},
            prepare({symbol, shares, cost}) {
              return {
                title: symbol || 'New holding',
                subtitle:
                  shares && cost ? `${shares} shares at $${Number(cost).toFixed(2)}` : undefined,
              }
            },
          },
        }),
      ],
      validation: (rule) => rule.max(10),
    }),
  ],
  preview: {
    prepare() {
      return {title: 'Stock Ticker'}
    },
  },
})
