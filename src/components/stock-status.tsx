import { stockState, type StockState } from "@/lib/catalog";

const copy: Record<StockState, (n: number) => string> = {
  "in-stock": () => "In stock",
  "low-stock": (n) => `Only ${n} left`,
  "out-of-stock": () => "Out of stock",
};

export function StockStatus({ stock }: { stock: number }) {
  const state = stockState(stock);
  return (
    <p className="text-label flex items-center gap-2" data-stock={state}>
      <span
        aria-hidden
        className={
          "size-2 rounded-full " +
          (state === "in-stock"
            ? "bg-foreground"
            : state === "low-stock"
              ? "border border-foreground bg-background"
              : "bg-muted")
        }
      />
      <span className={state === "out-of-stock" ? "text-muted" : undefined}>
        {copy[state](stock)}
      </span>
    </p>
  );
}
