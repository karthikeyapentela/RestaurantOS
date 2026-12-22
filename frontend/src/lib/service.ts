/** State for the interactive demo: one order moving from the phone to the kitchen to the owner. */
export const MENU = [
  { id: "thali", name: "House thali", price: 320 },
  { id: "dosa", name: "Ghee roast dosa", price: 180 },
  { id: "biryani", name: "Vegetable biryani", price: 260 },
  { id: "coffee", name: "Filter coffee", price: 60 },
] as const;

export type DishId = (typeof MENU)[number]["id"];
export type Cart = Partial<Record<DishId, number>>;
export type Status = "new" | "cooking" | "ready" | "served";
export type Order = { id: number; table: number; items: Cart; status: Status };

export const NEXT: Record<Status, Status | null> = { new: "cooking", cooking: "ready", ready: "served", served: null };

export type Service = { cart: Cart; orders: Order[]; nextId: number };

export const TABLE = 5;
export const opening: Service = {
  cart: {},
  nextId: 43,
  orders: [
    { id: 41, table: 2, items: { biryani: 2, coffee: 1 }, status: "cooking" },
    { id: 42, table: 7, items: { dosa: 1 }, status: "new" },
  ],
};

export type Action =
  | { type: "change"; dish: DishId; by: 1 | -1 }
  | { type: "order" }
  | { type: "advance"; id: number }
  | { type: "reset" };

export const count = (cart: Cart) => Object.values(cart).reduce((sum, n) => sum + n, 0);
export const total = (cart: Cart) => MENU.reduce((sum, dish) => sum + dish.price * (cart[dish.id] ?? 0), 0);

export function service(state: Service, action: Action): Service {
  switch (action.type) {
    case "change": {
      const quantity = Math.min(9, Math.max(0, (state.cart[action.dish] ?? 0) + action.by));
      return { ...state, cart: { ...state.cart, [action.dish]: quantity } };
    }
    case "order":
      if (!count(state.cart)) return state;
      return {
        cart: {},
        nextId: state.nextId + 1,
        orders: [...state.orders, { id: state.nextId, table: TABLE, items: state.cart, status: "new" }],
      };
    case "advance":
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === action.id ? { ...o, status: NEXT[o.status] ?? o.status } : o)),
      };
    case "reset":
      return opening;
  }
}
