import { auth } from "@clerk/nextjs/server";
import { getStripe } from "@/lib/stripe";
import { getSupabaseServiceRoleClient } from "@/lib/supabase";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new Response(JSON.stringify({ error: "Unauthenticated" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const body = (await req.json().catch(() => null)) as
    | { tier?: "pro" | "creator" | string; priceId?: string }
    | null;

  const requestedTier = body?.tier;
  const providedPriceId = body?.priceId;

  const proPriceId = process.env.STRIPE_PRO_PRICE_ID;
  const creatorPriceId = process.env.STRIPE_CREATOR_PRICE_ID;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const priceId =
    providedPriceId ??
    (requestedTier === "creator" ? creatorPriceId : proPriceId);

  if (!priceId) {
    return new Response(JSON.stringify({ error: "Missing price id" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = getSupabaseServiceRoleClient();
  const { data: dbUser } = await supabase
    .from("users")
    .select("id, email, stripe_customer_id")
    .eq("clerk_id", userId)
    .single();

  if (!dbUser) {
    return new Response(JSON.stringify({ error: "User not found" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: dbUser.stripe_customer_id ?? undefined,
    customer_email: dbUser.stripe_customer_id ? undefined : dbUser.email ?? undefined,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/profile?checkout=success`,
    cancel_url: `${appUrl}/pro?checkout=cancel`,
    metadata: {
      clerk_user_id: userId,
      supabase_user_id: dbUser.id,
      tier:
        requestedTier === "creator" ? "creator" : "pro",
    },
  });

  return new Response(JSON.stringify({ url: session.url }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

