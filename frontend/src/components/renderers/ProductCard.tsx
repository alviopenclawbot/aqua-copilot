"use client";

import { motion } from "framer-motion";
import { Star, ShoppingCart } from "lucide-react";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency?: string;
  rating?: number;
  imageUrl?: string;
  inStock?: boolean;
}

export function ProductCard(props: Product) {
  const currency = props.currency || "USD";
  const stars = Math.round(props.rating || 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      {props.imageUrl && (
        <div className="aspect-video w-full overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={props.imageUrl}
            alt={props.name}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 line-clamp-1">
            {props.name}
          </h3>
          {props.inStock !== undefined && (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                props.inStock
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {props.inStock ? "In stock" : "Out"}
            </span>
          )}
        </div>

        <p className="mt-1 text-sm text-slate-600 line-clamp-2">
          {props.description}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <div>
            <p className="text-xl font-bold text-slate-900">
              {currency === "USD" ? "$" : ""}
              {props.price.toFixed(2)}
              {currency !== "USD" && (
                <span className="ml-1 text-xs font-normal text-slate-500">
                  {currency}
                </span>
              )}
            </p>
            {props.rating !== undefined && (
              <div className="mt-0.5 flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < stars
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-200"
                    }`}
                  />
                ))}
                <span className="ml-1 text-xs text-slate-500">
                  {props.rating.toFixed(1)}
                </span>
              </div>
            )}
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-700">
            <ShoppingCart className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {products.map((p) => (
        <ProductCard key={p.id} {...p} />
      ))}
    </div>
  );
}
