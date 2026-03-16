import { headers } from "next/headers";
import { Webhook } from "svix";
import type { NextRequest } from "next/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return new Response("Missing Clerk webhook secret", { status: 500 });
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new Response("Missing Svix signature headers", { status: 400 });
  }

  const body = await req.text();

  const webhook = new Webhook(webhookSecret);

  let event: unknown;

  try {
    event = webhook.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    });
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  const payload = event as {
    type: string;
    data: {
      id: string;
      email_addresses?: { email_address: string }[];
      primary_email_address_id?: string;
      image_url?: string;
      first_name?: string | null;
      last_name?: string | null;
    };
  };

  if (payload.type === "user.created") {
    const { data } = payload;
    const email =
      data.email_addresses?.find(
        (e) => e.email_address === e.email_address
      )?.email_address ?? data.email_addresses?.[0]?.email_address ?? null;

    const nameParts = [data.first_name, data.last_name].filter(
      (part): part is string => Boolean(part)
    );

    const name = nameParts.length > 0 ? nameParts.join(" ") : null;

    const supabase = getSupabaseServiceRoleClient();

    // Create user in Supabase
    await supabase
      .from("users")
      .insert({
        clerk_id: data.id,
        email,
        name,
        avatar_url: data.image_url ?? null,
        tier: 'free',
        xp: 0,
        level: 1,
        streak_days: 0
      })
      .single();

    // Send welcome email via Resend
    if (email && process.env.RESEND_API_KEY) {
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: 'TwinAthlete <onboarding@twinathlete.club>',
            to: email,
            subject: 'Your twin is ready. Start talking.',
            html: `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0A0F1A; color: #white; padding: 40px; border-radius: 24px;">
                <h1 style="font-style: italic; font-weight: 900; letter-spacing: -0.05em; text-transform: uppercase;">
                  Twin<span style="color: #0EA5E9;">Athlete</span>
                </h1>
                <p style="font-size: 18px; line-height: 1.6; color: #94A3B8;">
                  Welcome to the platform, ${name || 'Legend'}. 
                  The digital souls of history's greatest athletes have been summoned.
                </p>
                <p style="font-size: 16px; color: #0EA5E9; font-weight: bold;">
                  Your connection is active. Your twin is ready.
                </p>
                <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.1);">
                  <a href="https://twinathlete.club" style="display: inline-block; background: #0EA5E9; color: #0A0F1A; padding: 16px 32px; border-radius: 12px; font-weight: 900; text-decoration: none; text-transform: uppercase; font-size: 12px; letter-spacing: 0.1em;">
                    Start Talking
                  </a>
                </div>
              </div>
            `
          })
        });
      } catch (err) {
        console.error("Failed to send welcome email:", err);
      }
    }
  }

  return new Response("ok", { status: 200 });
}


