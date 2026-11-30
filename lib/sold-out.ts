import type { MenuItem } from "./menu-data";
import { getServerSupabase } from "./supabase";

/**
 * Which of these items are sold out right now. Reads the database directly because getMenu() is cached and can still
 * show an item as in stock after staff mark it. If the read fails, falls back to the flags on the items passed in.
 */
export async function findSoldOut(items: MenuItem[]): Promise<MenuItem[]> {
  const cached = items.filter((i) => i.sold_out);
  const supabase = getServerSupabase();
  if (!supabase) return cached;

  try {
    // select("*") also works before supabase/sold-out.sql is run; naming the missing column would fail.
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .in("id", items.map((i) => i.id))
      .overrideTypes<MenuItem[], { merge: false }>();
    if (error) {
      console.error("[sold-out] Supabase error, using cached menu:", error.message);
      return cached;
    }
    const soldOutIds = new Set(data.filter((row) => row.sold_out).map((row) => row.id));
    return items.filter((i) => soldOutIds.has(i.id));
  } catch (e) {
    console.error("[sold-out] read failed, using cached menu:", e);
    return cached;
  }
}
