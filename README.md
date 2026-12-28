# Smart Business OS — Backend

Node.js + Express + MongoDB (Mongoose). All data is per-user (scoped by the JWT).

## Setup
```bash
cd backend
npm install
cp .env.example .env      # then edit .env (MONGO_URI, JWT_SECRET, CLIENT_URL)
npm run seed:addons       # optional: loads marketplace add-ons (placeholders, see utils/seedAddons.js)
npm run dev               # nodemon  (or: npm start)
```
MongoDB: install locally (`mongodb://127.0.0.1:27017/smart_business_os`) or use a free MongoDB Atlas
cluster and paste its connection string into `MONGO_URI`.

Frontend: in the project root run `npm run dev` (Vite, http://localhost:5173). `CLIENT_URL` in `.env` must match.

Auth: send `Authorization: Bearer <token>` on every endpoint marked 🔒.
Errors always look like `{ "success": false, "message": "...", "errors": [...] }`.

## Endpoints

### Auth
| Method | Path | Body |
|---|---|---|
| POST | /api/auth/register | `{ "name":"Ravi","email":"ravi@shop.com","password":"Secret123","businessName":"Ravi Kirana","businessType":"Grocery Stores" }` |
| POST | /api/auth/login | `{ "email":"ravi@shop.com","password":"Secret123" }` |
| GET 🔒 | /api/auth/me | — |

### Inventory 🔒
| Method | Path | Body / query |
|---|---|---|
| GET | /api/products | `?q=rice&category=Grocery&lowStock=true` |
| POST | /api/products | `{ "name":"Rice 5kg","category":"Grocery","price":620,"cost":540,"stock":40,"unit":"bag","lowStockThreshold":10,"sku":"RC5" }` |
| GET/PUT/DELETE | /api/products/:id | PUT takes any subset of the fields above |
| PATCH | /api/products/:id/stock | `{ "delta": 1 }` or `{ "delta": -1 }` (+/− stepper) |

### POS / Billing 🔒
| Method | Path | Body |
|---|---|---|
| POST | /api/sales | `{ "items":[{"productId":"<id>","qty":2}],"paymentMethod":"Credit","customerId":"<id>","discount":0 }` — paymentMethod: Cash/UPI/Card/Credit. Decrements stock, returns the receipt. Credit requires `customerId` and adds to their udhar balance. |
| GET | /api/sales | `?from=&to=&paymentMethod=&limit=` |
| GET | /api/sales/:id | — |

### Credit (Udhar) 🔒
| Method | Path | Body |
|---|---|---|
| GET | /api/credit | customers with balance + `totalOutstanding` |
| POST | /api/credit/payments | `{ "customerId":"<id>","amount":500,"method":"UPI","note":"part payment" }` |
| GET | /api/credit/payments | `?customerId=` |

### Customers (CRM) 🔒
| Method | Path | Body |
|---|---|---|
| GET | /api/customers | `?q=name` |
| POST | /api/customers | `{ "name":"Simran Kaur","phone":"9876500002","email":"s@x.com","address":"Ludhiana" }` |
| GET/PUT/DELETE | /api/customers/:id | GET includes sales + payments; DELETE blocked while credit is outstanding |

### Reports 🔒
| GET | /api/reports/overview | today's sales, outstanding credit, low-stock list, 14-day trend, health score |
|---|---|---|
| GET | /api/reports/summary?days=14 | totals, trend, top 5 products, payment mix |

### Marketplace
| Method | Path | Body |
|---|---|---|
| GET | /api/marketplace/addons , /addons/:idOrSlug | public |
| GET 🔒 | /api/marketplace/cart | — |
| POST 🔒 | /api/marketplace/cart | `{ "addonId":"<id>","qty":1 }` |
| PUT/DELETE 🔒 | /api/marketplace/cart/:addonId | PUT `{ "qty": 2 }`; DELETE /cart clears all |
| GET/POST 🔒 | /api/marketplace/wishlist | POST `{ "addonId":"<id>" }` |
| DELETE 🔒 | /api/marketplace/wishlist/:addonId | — |
| POST 🔒 | /api/marketplace/checkout | demo checkout, no real payment |
| GET 🔒 | /api/marketplace/orders | — |

### Demo
| POST 🔒 | /api/demo/reset | the "↺ Reset demo data" button: restores sample products/customers/14 days of sales |
|---|---|---|

## Calling it from React
```js
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
```
