# VyaparAI — Kirana Store AI Business Assistant

Built from the **VyaparAI | India AI Fest 2027** proposal deck (*An AI Operating Layer for India’s Small Businesses*).

## Features Implemented
- **Overview Cockpit**: Daily sales, estimated gross profit (operating expenses excluded), low/out-of-stock count, slow-moving capital, 7-day sales SVG chart, and the 4-step workflow (`Capture → Confirm → Update → Advise`).
- **Quick Sale & Voice Entry (EN / हिंदी)**: Fast tap-to-bill POS grid, payment mode selection (`Cash`, `UPI`, `Udhaar`), Web Speech API voice entry + Hinglish/English parser (`"Do packet milk aur ek bread"`), with mandatory **editable draft confirmation before saving**.
- **Supplier Bill Scanner**: Realistic sample wholesale bill (`Shree Ganesh Wholesale Distributors #SG-4821`) with animated scan preview, editable extracted line-item table, price-change flagging (Tata Salt ₹20 → ₹22), and workflow timer logging scan vs. manual entry time.
- **Stock & Inventory**: Low-stock alerts, slow-moving detection, physical shelf count reconciliation, spoilage/damage & return logging, and full audit trail.
- **Local Orders**: Neighborhood customer order request preview that feeds live into the Owner Order Queue; owner explicitly checks stock and confirms before deduction.
- **Ask VyaparAI Chatbot**: Read-only bilingual assistant powered by deterministic calculations over live shop records (answers `"Kal kya stock mangwau?"`, `"Mera paisa kahan phasa hai?"`, `"Aaj gross profit kitna hai?"`, `"₹5,000 mein kya mangwau?"`, `"Sales kyun gir rahi hain?"`, and product lookups).
- **Offline-First Storage & Optional SQLite Backend**: Saves automatically in `localStorage` when opened standalone, or syncs to `vyaparai.db` when served via `server.py`.

## Running Locally

### Option 1: Zero-setup static mode (offline `localStorage`)
Open `index.html` directly in any modern browser.

### Option 2: Python + SQLite mode (recommended, Slide 11 architecture)
```bash
python3 server.py --port 8080
```
Then open `http://127.0.0.1:8080`.

> **Note on Sample Data**: All store items, bills, sales, and customer orders are illustrative sample data for demonstration. No real pilot results are claimed.
