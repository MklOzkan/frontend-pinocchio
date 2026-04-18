import { ALL_PATHS } from "@/data/routes";

export function isRouteExist(path: string): boolean {
  return ALL_PATHS.some((route) => route.test(path));
}