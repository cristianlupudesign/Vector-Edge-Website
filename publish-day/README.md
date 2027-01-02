# Publish day

**Done on 2 January 2027.** The owner said yes, the theme **Vector Edge 2027** is live, and files 0 to 6 were sent without errors. Don't send them again: most would change nothing, but file 4 would add the seven answers a second time.

- The theme that was live before, "VE NEW MENU + PAGES 2026-11-27 (ready to publish)" (194559803709), is still in the store and can be published again.
- Read back the same day: 49 products active, the nine old kits archived, the new pages and articles visible, the forwards, the texts as in these files.
- Checked on the real shop: home page, kit page on a phone size, a basket of £69 (delivery £5.99) and one of £149 (free). No test order was placed.
- The delivery page says "Last updated: January 2027", not December 2026 as in file 0.

What follows is the plan as it was before publishing.

What to send to Shopify on the day the theme **Vector Edge 2027** (195667460413) goes live. Each file holds one Admin GraphQL call (`query` and `variables`). Nothing here runs by itself. The owner says yes to publishing that theme first.

Send them in this order, straight after the theme is published:

| Step | File | What it does |
| --- | --- | --- |
| 0 | (the theme) | Publish Vector Edge 2027 |
| 0b | `0-delivery-free-from-120.json` | Delivery: £5.99, free from £120 instead of £50 (owner, 2 January 2027). Changes the rate at the checkout, the FAQ and delivery pages and six answers. Send it at once after publishing: until then the former theme and the checkout both say £50 |
| 1 | `1-pages-and-news-on.json` | Shows the 17 new pages and five news articles, hides the old quote page so its address forwards to the new one |
| 2 | `2-products-on.json` | Puts 13 drafts on sale, archives the nine old van kits, opens Magnetic Vehicle Signs and Printed Logo Vehicle Decals in their designers, takes the line about red off Reflective Fleet Numbers (its form says it) |
| 3 | `3-forwards-and-category-texts.json` | Sends old addresses to better pages, the old kits to the kit page, and gives Design Services and Signs & Displays their new texts |
| 4 | `4-answers-for-ai-assistants.json` | Adds the answers about the new products |
| 5 | `5-full-texts.json` | The full first paragraph of the designer pages, the eight town pages, two products, one article and four answers |
| 6 | `6-blank-number-plates.json` | Puts the three job photos with blank number plates in place of the old ones |

## Before sending

- The shop is Vector Edge (712b9e.myshopify.com).
- Read the pages, products, forwards and texts named in the files again. They were right on 2 January 2027. If something changed since, change the call, not the shop.
- If "Van graphics by trade" or "Schedule & Rota Signs" gets another answer from the owner, take `van-trades` out of file 1 or add the product to file 2 and a forward for it to file 3.

## After sending

- Delivery: a basket of £99 must show £5.99 at the checkout and one of £149 must show free. If Shopify refuses the rate in file 0, change it by hand under Settings, Shipping and delivery. The owner still has to paste the delivery policy.
- Read everything back and compare.
- Look at the home page, the kit page, a design service, sticker sheets, prices, one old kit address, and the price on the card of Magnetic Vehicle Signs.
- The sticker and cut vinyl editors should now say "No artwork? We design it for £30".
