import "server-only";
import { cookies } from "next/headers";
import { THEME_COOKIE, toTheme, type Theme } from "./themes";

export async function getTheme(): Promise<Theme> {
  return toTheme((await cookies()).get(THEME_COOKIE)?.value);
}
