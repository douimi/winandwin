import { cityRoute } from '../../../_landing/city-page'

const { generateStaticParams, generateMetadata, Page } = cityRoute('en', 'france')

// Cities come from _landing/cities.ts; any other slug is a 404
export const dynamicParams = false
export { generateStaticParams, generateMetadata }
export default Page
