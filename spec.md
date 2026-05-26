# Specification

## Summary
**Goal:** Let signed-in users export their own court case data (including hearing events) via a backend API and download it from the Dashboard.

**Planned changes:**
- Add a Motoko canister query method that returns an export payload containing only the caller’s court cases and associated hearing events, scoped to the caller’s Principal.
- Enforce existing access-control behavior for export (unauthorized error when not signed in/allowed).
- Add a Dashboard “Export” action for signed-in users to fetch the export payload and download it as a local file (e.g., JSON).
- Add UI loading state during export and user-facing toast notifications for success/failure, without disrupting existing search/filter interactions.

**User-visible outcome:** A signed-in user can click an “Export” action on the Dashboard to download a file containing their court cases and related hearing events, with clear loading and success/error feedback.
