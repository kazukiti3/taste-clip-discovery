import { supabase } from "@/integrations/supabase/client";

export const GOROICHI_SHOP_ID = "b0a31bcb-9812-41ac-a742-df488811e890";

export type GoroichiOrderItem = {
  id: string;
  code: string;
  name: string;
  quantity: number;
};

export type GoroichiReservationRequest = {
  id: string;
  guest_name: string;
  party_size: number;
  reservation_date: string;
  reservation_time: string;
  request_note: string | null;
  status: string;
  created_at: string;
};

export type GoroichiOrder = {
  id: string;
  seat_code: string;
  items: GoroichiOrderItem[];
  note: string | null;
  status: string;
  created_at: string;
  updated_at: string | null;
};

export type GoroichiStaffCall = {
  id: string;
  seat_code: string;
  message: string | null;
  status: string;
  created_at: string;
  updated_at: string | null;
};

type ReservationInput = Omit<GoroichiReservationRequest, "id" | "status" | "created_at">;
type OrderInput = Omit<GoroichiOrder, "id" | "status" | "created_at" | "updated_at">;
type StaffCallInput = Omit<GoroichiStaffCall, "id" | "status" | "created_at" | "updated_at">;

const storageKeys = {
  reservations: "goroichi-prototype-reservations",
  orders: "goroichi-prototype-orders",
  calls: "goroichi-prototype-staff-calls",
};

const createId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const readLocal = <T>(key: string): T[] => {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "[]") as T[];
  } catch {
    return [];
  }
};

const writeLocal = <T extends { id: string }>(key: string, row: T) => {
  if (typeof window === "undefined") return;
  const rows = readLocal<T>(key).filter((item) => item.id !== row.id);
  window.localStorage.setItem(key, JSON.stringify([row, ...rows].slice(0, 100)));
};

const updateLocal = <T extends { id: string }>(key: string, id: string, patch: Partial<T>) => {
  if (typeof window === "undefined") return;
  const rows = readLocal<T>(key).map((item) => (item.id === id ? { ...item, ...patch } : item));
  window.localStorage.setItem(key, JSON.stringify(rows));
};

export const submitGoroichiReservation = async (input: ReservationInput) => {
  const localRow: GoroichiReservationRequest = {
    id: createId("G56-R"),
    ...input,
    status: "new",
    created_at: new Date().toISOString(),
  };

  const { data, error } = await (supabase as any)
    .from("goroichi_reservation_requests")
    .insert({
      shop_id: GOROICHI_SHOP_ID,
      guest_name: input.guest_name,
      party_size: input.party_size,
      reservation_date: input.reservation_date,
      reservation_time: input.reservation_time,
      request_note: input.request_note,
      status: "new",
    })
    .select("id, guest_name, party_size, reservation_date, reservation_time, request_note, status, created_at")
    .single();

  if (!error && data) return data as GoroichiReservationRequest;

  console.warn("[goroichi] reservation fallback", error?.message);
  writeLocal(storageKeys.reservations, localRow);
  return localRow;
};

export const submitGoroichiOrder = async (input: OrderInput) => {
  const localRow: GoroichiOrder = {
    id: createId("G56-O"),
    ...input,
    status: "new",
    created_at: new Date().toISOString(),
    updated_at: null,
  };

  const { data, error } = await (supabase as any)
    .from("goroichi_orders")
    .insert({
      shop_id: GOROICHI_SHOP_ID,
      seat_code: input.seat_code,
      items: input.items,
      note: input.note,
      status: "new",
    })
    .select("id, seat_code, items, note, status, created_at, updated_at")
    .single();

  if (!error && data) return data as GoroichiOrder;

  console.warn("[goroichi] order fallback", error?.message);
  writeLocal(storageKeys.orders, localRow);
  return localRow;
};

export const submitGoroichiStaffCall = async (input: StaffCallInput) => {
  const localRow: GoroichiStaffCall = {
    id: createId("G56-C"),
    ...input,
    status: "open",
    created_at: new Date().toISOString(),
    updated_at: null,
  };

  const { data, error } = await (supabase as any)
    .from("goroichi_staff_calls")
    .insert({
      shop_id: GOROICHI_SHOP_ID,
      seat_code: input.seat_code,
      message: input.message,
      status: "open",
    })
    .select("id, seat_code, message, status, created_at, updated_at")
    .single();

  if (!error && data) return data as GoroichiStaffCall;

  console.warn("[goroichi] staff call fallback", error?.message);
  writeLocal(storageKeys.calls, localRow);
  return localRow;
};

export const fetchGoroichiStaffQueue = async () => {
  const [ordersRes, callsRes, reservationsRes] = await Promise.all([
    (supabase as any)
      .from("goroichi_orders")
      .select("id, seat_code, items, note, status, created_at, updated_at")
      .eq("shop_id", GOROICHI_SHOP_ID)
      .order("created_at", { ascending: false })
      .limit(80),
    (supabase as any)
      .from("goroichi_staff_calls")
      .select("id, seat_code, message, status, created_at, updated_at")
      .eq("shop_id", GOROICHI_SHOP_ID)
      .order("created_at", { ascending: false })
      .limit(80),
    (supabase as any)
      .from("goroichi_reservation_requests")
      .select("id, guest_name, party_size, reservation_date, reservation_time, request_note, status, created_at")
      .eq("shop_id", GOROICHI_SHOP_ID)
      .order("created_at", { ascending: false })
      .limit(80),
  ]);

  return {
    orders: ordersRes.error ? readLocal<GoroichiOrder>(storageKeys.orders) : (ordersRes.data ?? []) as GoroichiOrder[],
    calls: callsRes.error ? readLocal<GoroichiStaffCall>(storageKeys.calls) : (callsRes.data ?? []) as GoroichiStaffCall[],
    reservations: reservationsRes.error
      ? readLocal<GoroichiReservationRequest>(storageKeys.reservations)
      : (reservationsRes.data ?? []) as GoroichiReservationRequest[],
    source: ordersRes.error || callsRes.error || reservationsRes.error ? "local" : "supabase",
  };
};

export const updateGoroichiOrderStatus = async (id: string, status: string) => {
  updateLocal<GoroichiOrder>(storageKeys.orders, id, { status, updated_at: new Date().toISOString() } as Partial<GoroichiOrder>);
  await (supabase as any).from("goroichi_orders").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
};

export const updateGoroichiStaffCallStatus = async (id: string, status: string) => {
  updateLocal<GoroichiStaffCall>(storageKeys.calls, id, { status, updated_at: new Date().toISOString() } as Partial<GoroichiStaffCall>);
  await (supabase as any).from("goroichi_staff_calls").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
};

export const updateGoroichiReservationStatus = async (id: string, status: string) => {
  updateLocal<GoroichiReservationRequest>(storageKeys.reservations, id, { status } as Partial<GoroichiReservationRequest>);
  await (supabase as any).from("goroichi_reservation_requests").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
};
