import { Body, Equator, Horizon, Illumination, MoonPhase, Observer, SearchRiseSet } from "astronomy-engine";

export type SkyBodyInfo = { name: string; altitude: number; azimuth: number; visible: boolean };
export type SkyTodayData = {
  moonPhase: string;
  moonIllumination: number;
  sunrise: Date | null;
  sunset: Date | null;
  moonrise: Date | null;
  moonset: Date | null;
  planets: SkyBodyInfo[];
};

const PLANETS: Array<[Body, string]> = [
  [Body.Mercury, "Mercúrio"], [Body.Venus, "Vênus"], [Body.Mars, "Marte"],
  [Body.Jupiter, "Júpiter"], [Body.Saturn, "Saturno"], [Body.Uranus, "Urano"], [Body.Neptune, "Netuno"],
];

function phaseName(angle: number) {
  if (angle < 22.5 || angle >= 337.5) return "Lua Nova";
  if (angle < 67.5) return "Crescente";
  if (angle < 112.5) return "Quarto Crescente";
  if (angle < 157.5) return "Gibosa Crescente";
  if (angle < 202.5) return "Lua Cheia";
  if (angle < 247.5) return "Gibosa Minguante";
  if (angle < 292.5) return "Quarto Minguante";
  return "Minguante";
}

export function calculateSkyToday(latitude: number, longitude: number, date = new Date()): SkyTodayData {
  const observer = new Observer(latitude, longitude, 0);
  const event = (body: Body, direction: 1 | -1) => SearchRiseSet(body, observer, direction, date, 1)?.date ?? null;
  const planets = PLANETS.map(([body, name]) => {
    const equatorial = Equator(body, date, observer, true, true);
    const horizontal = Horizon(date, observer, equatorial.ra, equatorial.dec, "normal");
    return { name, altitude: Math.round(horizontal.altitude), azimuth: Math.round(horizontal.azimuth), visible: horizontal.altitude > 0 };
  });

  return {
    moonPhase: phaseName(MoonPhase(date)),
    moonIllumination: Math.round(Illumination(Body.Moon, date).phase_fraction * 100),
    sunrise: event(Body.Sun, 1), sunset: event(Body.Sun, -1),
    moonrise: event(Body.Moon, 1), moonset: event(Body.Moon, -1), planets,
  };
}

