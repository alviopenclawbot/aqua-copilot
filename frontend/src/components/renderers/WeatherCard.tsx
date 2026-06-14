"use client";

import { motion } from "framer-motion";
import { Sun, Cloud, CloudRain, CloudSnow, Wind, Droplets } from "lucide-react";

type WeatherCondition = "sunny" | "cloudy" | "rainy" | "snowy";

interface WeatherData {
  city: string;
  temperature: number;
  condition: WeatherCondition;
  humidity: number;
  windSpeed: number;
  forecast?: { day: string; high: number; low: number; condition: WeatherCondition }[];
}

const conditionIcons: Record<WeatherCondition, typeof Sun> = {
  sunny: Sun,
  cloudy: Cloud,
  rainy: CloudRain,
  snowy: CloudSnow,
};

const conditionColors: Record<WeatherCondition, string> = {
  sunny: "from-amber-400 to-orange-500",
  cloudy: "from-slate-400 to-slate-500",
  rainy: "from-blue-400 to-blue-600",
  snowy: "from-cyan-300 to-blue-400",
};

export function WeatherCard(props: WeatherData) {
  const Icon = conditionIcons[props.condition] || Sun;
  const gradient = conditionColors[props.condition] || conditionColors.sunny;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`rounded-2xl bg-gradient-to-br ${gradient} p-4 sm:p-5 text-white shadow-lg overflow-hidden`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider opacity-90">
            Weather in
          </p>
          <h3 className="text-lg sm:text-xl font-semibold truncate">
            {props.city}
          </h3>
        </div>
        <div className="rounded-full bg-white/20 p-2.5 backdrop-blur-sm">
          <Icon className="h-6 w-6" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-4xl sm:text-5xl font-bold tracking-tight">
          {props.temperature}°
        </span>
        <span className="text-sm capitalize opacity-90">
          {props.condition}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 backdrop-blur-sm">
          <Droplets className="h-3.5 w-3.5" />
          <span>{props.humidity}% humidity</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1.5 backdrop-blur-sm">
          <Wind className="h-3.5 w-3.5" />
          <span>{props.windSpeed} km/h</span>
        </div>
      </div>

      {props.forecast && props.forecast.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/20 pt-3">
          {props.forecast.slice(0, 3).map((day) => {
            const DayIcon = conditionIcons[day.condition] || Sun;
            return (
              <div key={day.day} className="text-center">
                <p className="text-xs font-medium opacity-90">{day.day}</p>
                <DayIcon className="mx-auto mt-1 h-5 w-5" />
                <p className="mt-0.5 text-xs">
                  <span className="font-semibold">{day.high}°</span>{" "}
                  <span className="opacity-75">{day.low}°</span>
                </p>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
