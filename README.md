# `<SubscriptionDetailsButton />` ignores account credits

Minimal reproduction of a Clerk Billing display bug: when a user has account credit, the subscription details drawer still shows the plan's full price as **Next payment amount**. The UserProfile **Billing** tab does the same in its Overview, directly above the **Account credits** balance.

Clerk's [account credits guide](https://clerk.com/docs/guides/billing/account-credits) says credits "are automatically applied whenever Clerk creates an eligible charge, such as a subscription renewal". So in the screenshots below, with a $6.99/month plan and $1.61 of credit, the next payment is $5.38.

| Subscription details drawer | UserProfile → Billing |
| :-: | :-: |
| <img src="screenshots/drawer-699-credit-161.png" width="300" alt="Next payment amount USD $6.99"> | <img src="screenshots/billing-699-credit-161.png" width="520" alt="Overview $6.99, Account credits $1.61"> |
| Next payment amount: USD $6.99 | Overview: $6.99, above Account credits: $1.61 |

Versions: `@clerk/nextjs` 7.11.0, which loads `@clerk/clerk-js` 6.50.1 and `@clerk/ui` 1.47.2 (the latest), Next.js 16.5.0 and React 19.3.1.

## Steps

1. In a Clerk application with Billing enabled, create a user plan with a monthly price (here: Pro, $6.99/month).
2. `cp .env.example .env.local` and set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`. That's the only key the app needs: every component it uses runs in the browser.
3. `pnpm install && pnpm dev`, then open http://localhost:3000.
4. Sign in and subscribe to the monthly plan in the pricing table, with a test card.
5. Give that user account credit through the Backend API:

   ```sh
   curl -X POST "https://api.clerk.com/v1/users/$USER_ID/billing/credits" \
     -H "Authorization: Bearer $CLERK_SECRET_KEY" \
     -H "Content-Type: application/json" \
     -d '{"amount": 161, "currency": "USD", "action": "increase", "idempotency_key": "repro-1"}'
   ```

6. Reload and press **Open subscription details**: *Next payment amount* is the full price.
7. Open the avatar menu → **Manage account** → **Billing**: the Overview shows the full price, with the credit balance under it.

## Expected

Both show what will be charged at the next payment ($5.38 here), or the price, a credit line and the amount due.

## Actual

Both show the price before credit. The drawer prints `subscription.nextPayment.amount` as is: [`packages/ui/src/components/SubscriptionDetails/index.tsx` L349–357](https://github.com/clerk/javascript/blob/0e74ee4a2cfea972d13c3152b65c1fade14fd251/packages/ui/src/components/SubscriptionDetails/index.tsx#L349-L357).

The whole reproduction is [`app/page.tsx`](app/page.tsx) and [`app/layout.tsx`](app/layout.tsx).
