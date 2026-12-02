# Vector Edge review kit

Every review QR code, plate and message points to one page:
**vectoredge.co.uk/pages/leave-a-review**

That page sends people to Google (and Facebook, if you add it), gives them three prompts on what to write, and has a private feedback form. Because everything points at your own page, you can change the Google link at any time without reprinting a single sticker.

## One-time setup (about 10 minutes)

1. **Get your Google review link.** In your Google Business Profile, choose *Ask for reviews* (or *Get more reviews*) and copy the link. It looks like `https://g.page/r/…/review`.
2. **Upload the theme files.** `sections/leave-a-review.liquid` and `templates/page.leave-a-review.json` from this repository go into your live theme (they arrive automatically if the theme is connected to this GitHub repo).
3. **Create the page.** Shopify admin → *Online Store → Pages → Add page*. Title: `Leave a review`. Set the URL handle to `leave-a-review` and the template to `leave-a-review`. Save. Leave it out of your main menu if you like; it works from the QR codes alone.
4. **Paste the Google link.** *Online Store → Themes → Customize*, open the Leave a review page, select the section, paste the link into **Google review link**. Add your Facebook reviews link too if you use it.
5. **Test it.** Scan the QR on `print/36-review-plate.pdf` with your phone and check the Google button opens your review box.

## The printed pieces

| File | Use it for |
| --- | --- |
| `print/36-review-plate.pdf` page 1 | Scan-only plate, 100 × 100 mm. Counter, workshop wall, van dashboard. |
| `print/36-review-plate.pdf` page 2 | Tap-or-scan plate. Stick an NFC tag (NTAG213 or similar) behind it, programmed with the same review page address. |
| `print/15-review-card.pdf` | A6 card to hand over or leave on the dashboard when you finish a fit. |
| `print/35-aftercare-leaflet.pdf` | The aftercare leaflet's back panel has the same review QR. |

## When to ask

- **Same day as the fit**, once the customer has seen the finished job and is happy with it. That's when they're most likely to do it.
- **Ask everyone**, not just the customers you think are happy.
- **One reminder** after about five days if they haven't left one. Then leave it.

## Messages to copy

### Text or WhatsApp — same day

> Hi [name], thanks for having us out today. Hope the [van / window / sign] is already turning heads. If you've got a minute, a quick review really helps a small local business like ours: vectoredge.co.uk/pages/leave-a-review
> Any problems at all, just reply here. — [your name], Vector Edge

### Text or WhatsApp — one reminder, about five days later

> Hi [name], [your name] from Vector Edge. How's the [van / window] looking? If you get a minute this week, a review would mean a lot: vectoredge.co.uk/pages/leave-a-review. Thanks either way.

### Email

> **Subject:** Thanks from Vector Edge, and a small favour
>
> Hi [name],
>
> Thanks for choosing Vector Edge for your [job]. It was good to get it fitted at [place] on [day].
>
> If you're happy with how it's turned out, a short review helps other people in [area] find us:
> **vectoredge.co.uk/pages/leave-a-review**
>
> It takes about a minute. If anything isn't right, reply to this email or call 07348 580 359 and we'll sort it.
>
> Your aftercare guide is attached, and your design stays on file if you ever change the van.
>
> Thanks,
> [your name]
> Vector Edge · Mobile signwriting, West London
> 07348 580 359 · vectoredge.co.uk

## Replying to reviews

Reply to every review, good or bad, within a couple of days. People read the replies.

**Good review**

> Thanks [name]. It was a pleasure fitting the [job] in [area]. Glad it's getting noticed. Give us a shout when the next van arrives. — [your name], Vector Edge

**Unhappy review**

> Hi [name], sorry to hear this. That's not the finish we aim for. I'd like to put it right. Please call me on 07348 580 359 or reply to our last message and I'll come and look at it. — [your name], Vector Edge

Keep it short, polite and offline. Don't argue in public.

## Rules that keep your reviews safe

Breaking these can get reviews removed, or your profile restricted, and some are illegal in the UK.

- **Ask everyone the same way.** Don't send unhappy customers somewhere else first. The review page shows the review links and the feedback form to everyone for this reason.
- **No rewards for reviews.** No discounts, freebies or prize draws in return for a review.
- **Only real customers.** Never write reviews yourself, and don't ask friends or family to review work you didn't do for them.
- **Don't tell people what to write.** The prompts on the page are suggestions only.
