import {person} from './documents/person'
import {page} from './documents/page'
import {post} from './documents/post'
import {faq} from './documents/faq'
import {callToAction} from './objects/callToAction'
import {infoSection} from './objects/infoSection'
import {faqSection} from './objects/faqSection'
import {review} from './objects/review'
import {reviewCarousel} from './objects/reviewCarousel'
import {retroCta} from './objects/retroCta'
import {settings} from './singletons/settings'
import {stockTicker} from './singletons/stockTicker'
import {link} from './objects/link'
import {blockContent} from './objects/blockContent'
import button from './objects/button'
import {blockContentTextOnly} from './objects/blockContentTextOnly'

// Export an array of all the schema types.  This is used in the Sanity Studio configuration. https://www.sanity.io/docs/studio/schema-types

export const schemaTypes = [
  // Singletons
  settings,
  stockTicker,
  // Documents
  page,
  post,
  person,
  faq,
  // Objects
  button,
  blockContent,
  blockContentTextOnly,
  infoSection,
  faqSection,
  review,
  reviewCarousel,
  retroCta,
  callToAction,
  link,
]
