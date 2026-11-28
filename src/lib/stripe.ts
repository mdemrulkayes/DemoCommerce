import Stripe from "stripe";

let client: Stripe | undefined;

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
  return (client ??= new Stripe(process.env.STRIPE_SECRET_KEY));
}

export const siteUrl = () => process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
