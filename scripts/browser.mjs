import { chromium } from 'playwright-core'
import { serve } from './server.mjs'

export async function browserRun(run) {
  const server = await serve(0,'/prompts/')
  let browser
  try {
    browser = await chromium.launch({channel:'chrome'})
    await run(browser, server.url)
  } finally {
    await browser?.close()
    server.close()
  }
}
export const visible = async (page, selector) => page.locator(selector).first().waitFor({state:'visible',timeout:4500})
export const mobile = width => ({viewport:{width,height:844},isMobile:true,hasTouch:true})
