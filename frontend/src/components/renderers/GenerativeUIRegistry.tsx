"use client";

import { z } from "zod";
import { useComponent } from "@copilotkit/react-core/v2";
import { WeatherCard } from "./WeatherCard";
import { ProductCard, ProductGrid } from "./ProductCard";
import { ChartRenderer } from "./ChartRenderer";
import { ImageResponse } from "./ImageResponse";

/**
 * Registers all generative UI renderers with CopilotKit.
 * The backend Deep Agent emits tool calls with these names; the React
 * components render inline in the chat with the tool's args as props.
 */
export function GenerativeUIRegistry() {
  useComponent({
    name: "show_weather_card",
    description:
      "Display a beautiful weather card for a city. Use when the user asks about weather, temperature, or conditions for a location.",
    parameters: z.object({
      city: z.string().describe("City name"),
      temperature: z.number().describe("Temperature in Celsius"),
      condition: z
        .enum(["sunny", "cloudy", "rainy", "snowy"])
        .describe("Weather condition"),
      humidity: z.number().describe("Humidity percentage 0-100"),
      windSpeed: z.number().describe("Wind speed in km/h"),
      forecast: z
        .array(
          z.object({
            day: z.string(),
            high: z.number(),
            low: z.number(),
            condition: z.enum(["sunny", "cloudy", "rainy", "snowy"]),
          })
        )
        .optional()
        .describe("3-day forecast"),
    }),
    render: WeatherCard,
  });

  useComponent({
    name: "show_product_card",
    description:
      "Display a product card with image, price, rating, and add-to-cart button. Use when recommending a single product.",
    parameters: z.object({
      id: z.string(),
      name: z.string(),
      description: z.string(),
      price: z.number(),
      currency: z.string().optional().default("USD"),
      rating: z.number().min(0).max(5).optional(),
      imageUrl: z.string().url().optional(),
      inStock: z.boolean().optional(),
    }),
    render: ProductCard,
  });

  useComponent({
    name: "show_product_grid",
    description:
      "Display a grid of product cards. Use when showing multiple products, e.g. for a search or category browse.",
    parameters: z.object({
      products: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          description: z.string(),
          price: z.number(),
          currency: z.string().optional(),
          rating: z.number().min(0).max(5).optional(),
          imageUrl: z.string().url().optional(),
          inStock: z.boolean().optional(),
        })
      ),
    }),
    render: ({ products }: { products: any[] }) => (
      <ProductGrid products={products || []} />
    ),
  });

  useComponent({
    name: "show_chart",
    description:
      "Display a chart (bar, line, or pie) with the given data. Use when the user wants to visualize data, compare values, or see trends.",
    parameters: z.object({
      title: z.string().describe("Chart title"),
      type: z
        .enum(["bar", "line", "pie"])
        .describe("Chart type: bar, line, or pie"),
      data: z
        .array(
          z.object({
            label: z.string(),
            value: z.number(),
          })
        )
        .describe("Data points"),
      unit: z.string().optional().describe("Unit for values (e.g. 'kg', '%', 'USD')"),
      colors: z
        .array(z.string())
        .optional()
        .describe("Custom color palette (hex codes)"),
    }),
    render: ChartRenderer,
  });

  useComponent({
    name: "show_image",
    description:
      "Display an image with a caption. Use when showing visual content, photos, or generated images. Use a working public image URL (e.g. https://picsum.photos/seed/{seed}/{w}/{h} or https://images.unsplash.com/...).",
    parameters: z.object({
      imageUrl: z
        .string()
        .url()
        .describe(
          "URL of the image (use picsum.photos or images.unsplash.com for reliable results)"
        ),
      caption: z.string().describe("Caption text describing the image"),
      source: z.string().optional().describe("Image source attribution"),
    }),
    render: ImageResponse,
  });

  // Aquaculture-specific component
  useComponent({
    name: "show_pen_dashboard",
    description:
      "Display a dashboard for a fish pen with average weight, mortality, FCR, biomass, and a recommendation.",
    parameters: z.object({
      penId: z.string().describe("Pen identifier (e.g. PEN-A1)"),
      avgWeightKg: z.number().describe("Average fish weight in kg"),
      mortalityPct: z.number().describe("Mortality percentage"),
      fcr: z.number().describe("Feed Conversion Ratio"),
      biomassKg: z.number().describe("Total biomass in kg"),
      recommendation: z.string().describe("Recommended action"),
    }),
    render: ({ penId, avgWeightKg, mortalityPct, fcr, biomassKg, recommendation }: any) => (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">{penId}</h3>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
            Live
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric label="Avg Weight" value={`${avgWeightKg.toFixed(2)} kg`} />
          <Metric label="Mortality" value={`${mortalityPct.toFixed(1)}%`} />
          <Metric label="FCR" value={fcr.toFixed(2)} />
          <Metric label="Biomass" value={`${biomassKg.toLocaleString()} kg`} />
        </div>
        <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50 p-2.5 text-xs text-sky-900">
          <strong className="font-semibold">Recommended action:</strong> {recommendation}
        </div>
      </div>
    ),
  });

  return null;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 text-center">
      <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="mt-0.5 text-sm font-semibold text-slate-900">{value}</div>
    </div>
  );
}
