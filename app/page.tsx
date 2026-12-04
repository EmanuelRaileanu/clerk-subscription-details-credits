"use client";

import { PricingTable, Show, SignInButton, UserButton } from "@clerk/nextjs";
import { SubscriptionDetailsButton } from "@clerk/nextjs/experimental";

export default function Home() {
  return (
    <main style={{ maxWidth: 960, margin: "40px auto", padding: "0 16px"}}>
      <Show when="signed-out">
        <SignInButton />
      </Show>
      <Show when="signed-in">
        <header style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 32 }}>
          <UserButton />
          <SubscriptionDetailsButton for="user">
            <button>Open subscription details</button>
          </SubscriptionDetailsButton>
        </header>
        <PricingTable for="user" />
      </Show>
    </main>
  );
}
