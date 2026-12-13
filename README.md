# Forge Athletic Club (React + Vite)

    npm install
    npm run dev

- `src/App.jsx` – page layout and shared state (user, popup, bookings)
- `src/components/` – one file per section
- `src/data/data.js` – programs, coaches, timetable, foods
- `src/utils.js` – localStorage and form validation

## Member dashboard
After logging in, click **My dashboard** for your plan, receipts, requests, and the workout and body weight tracker.

## Payments
Choose a plan → log in or register → pay. Demo mode by default:
card 4111 1111 1111 1111 (any future expiry and CVV). A card ending 0002, e.g. 4000 0000 0000 0002, is declined.

For Razorpay's test checkout, create `.env` with `VITE_RAZORPAY_KEY_ID=rzp_test_...` and restart. Never put the key secret in this project.
Before taking real money, add a backend that creates the order, verifies the signature and stores the membership.

Login data is stored in the browser (demo only, no backend).

## Login and password reset
Forgot password runs in demo mode: the reset code is shown on screen because there is no server to email it.
Do not use this for real accounts; a backend must send the code and verify it.
