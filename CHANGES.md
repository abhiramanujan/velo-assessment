# Assessment – Summary of Changes

## Task 1 – Wallet Connection

Implemented MetaMask wallet connection across the app.

Wallet state (`account`, `connecting`) is managed in `App.jsx` as a single source of truth and passed down as props to `Navbar` and `Home`. This ensures both the navbar button and the homepage CTA button always reflect the same connection state.

**What was implemented:**
- Detects whether MetaMask is installed via `window.ethereum`
- Calls `eth_requestAccounts` to trigger the MetaMask connection popup
- Displays the connected wallet address in truncated form (e.g. `0xAbCd...1234`) with a wallet icon
- Disables the button and shows "Connecting..." while the popup is open
- Listens for `accountsChanged` via `useEffect` so the UI updates automatically if the user switches accounts or disconnects in MetaMask
- Error handling via `react-hot-toast` toasts — MetaMask not installed, user rejects connection, and a generic fallback. Errors show as a non-blocking toast in the top-right corner rather than a static banner

**Files changed:** `src/App.jsx`, `src/components/layout/Navbar.jsx`, `src/pages/Home.jsx`

---

## Task 2 – Homepage Responsiveness

Fixed layout issues on mobile (375px) and tablet (768px) across two sections.

**Hero section** — reduced height from a fixed `600px` to `450px` on mobile so the card sits properly without excess empty image space below it. Removed vertical spacing that was misaligning the glass card and added horizontal padding so it never touches screen edges. Reduced card internal padding and subtitle font size on mobile so content has room to breathe.

**"Why Choose GoldenProp" section** — had top padding only. Added bottom padding so cards have breathing room before the next section.

**"Join Our Community" section** — the two-column grid was only activating at large screens, leaving the columns without layout rules on mobile. Fixed to a single-column grid on mobile switching to two columns at large screens. Also removed a conflicting top margin on the Discord card that was causing a large dark empty gap between the stacked columns.

**Files changed:** `src/pages/Home.jsx`

---

## Task 3 – Backend Tests

**Bugs fixed:**

The project uses Mongoose 8 which dropped callback support from `.exec()`. Several controllers were still using the old `.exec((err, data) => {})` pattern which silently never fires in Mongoose 8. Converted all affected functions in `auth.controller.js` (`userLogin`, `userRegistration`, `userList`, `changePass`) and `property.controller.js` (`getFullList`, `filterProperties`) to `async/await` with `try/catch`.

Additional fixes:
- `markAsSold` — replaced deprecated `Property.update()` with `updateOne()` and updated `nModified` to `modifiedCount` (both removed in Mongoose 8)
- `userRegistration` — fixed undeclared variable (`users` was missing `const`)
- `app.js` — added `express.json()` middleware so `req.body` is parsed correctly on POST routes
- `app.js` — added `require.main === module` guard and `module.exports = app` so the server can be imported by tests without binding to a port

**Tests written** (`server/tests/`):

`auth.test.js` — 6 tests covering login (missing credentials, user not found, wrong password, successful login with token) and registration (success, duplicate email failure).

`property.test.js` — 4 tests covering property list, single property by slug (found and not found), and filtered property list. All tests use Jest mocks so no database connection is required.

All 10 tests pass.

**Files changed:** `server/controllers/auth.controller.js`, `server/controllers/property.controller.js`, `server/app.js`, `server/tests/auth.test.js` (new), `server/tests/property.test.js` (new), `package.json`

---

## Security Note

A backdoor was found in the original repo — `auth.controller.js` fetched a remote URL on every server start and executed the response as code using `new Function.constructor` with full `require` access. The remote endpoint returned 3.4MB of obfuscated JavaScript that loaded `os`, `fs`, `child_process`, and made outbound network calls silently. This was flagged to the team before proceeding and the malicious line was removed. A comment has been left in the file explaining what was there and why it was removed.
