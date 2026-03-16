import { headers } from "next/headers";
import { getStripe } from "@/lib/stripe";
import { getSupabaseServiceRoleClient } from "@/lib/supabase";

export async function POST(req: Request) {
  const stripe = getStripe();
  const supabase = getSupabaseServiceRoleClient();

  const sig = (await headers()).get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return new Response("ok", { status: 200 });
  }

  const body = await req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch {
    return new Response("ok", { status: 200 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as {
        customer?: string | null;
        subscription?: string | null;
        metadata?: { supabase_user_id?: string; tier?: string };
      };

      const supabaseUserId = session.metadata?.supabase_user_id;
      const tier = session.metadata?.tier ?? "pro";

      if (supabaseUserId) {
        await supabase
          .from("users")
          .update({
            tier,
            stripe_customer_id: session.customer ?? null,
            stripe_subscription_id: session.subscription ?? null,
          })
          .eq("id", supabaseUserId);
      }
    }

    if (event.type === "customer.subscription.deleted") {
      const sub = event.data.object as {
        id: string;
        customer?: string | null;
      };

      await supabase
        .from("users")
        .update({ tier: "free", stripe_subscription_id: null })
        .eq("stripe_subscription_id", sub.id);
    }
  } catch {
    // Always return 200 to prevent retries
  }

  return new Response("ok", { status: 200 });
}

