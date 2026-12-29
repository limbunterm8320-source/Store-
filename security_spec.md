# KRAMA Fashion Store — Security Specification (Phase 0)

## 1. Data Invariants
1. **Public Read / Admin-Only Write Catalog**: `categories`, `products`, and `settings/store` are publicly readable so shoppers can browse the storefront, but ONLY verified admins (`isAdmin()`) may create, update, or delete them.
2. **Product Category Integrity**: When creating a product, `categoryId` must reference an existing document in `/categories/{categoryId}`.
3. **Owner-Only PII Isolation**: `users/{userId}`, `users/{userId}/addresses/{addressId}`, `users/{userId}/cart/{itemId}`, `users/{userId}/wishlist/{productId}` are strictly restricted to `isOwner(userId)` or `isAdmin()`. No blanket signed-in reads are allowed.
4. **No Self-Assigned Admin Roles**: Users can never write to `/admins/{uid}` or inject a `role` / `isAdmin` field into `/users/{userId}`.
5. **Order Ownership & State Integrity**:
   - Every order's `ownerId` must match `request.auth.uid` on creation and is immutable forever.
   - `list` queries on `/orders` enforce `isAdmin() || resource.data.ownerId == request.auth.uid`.
   - Orders start strictly as `awaiting_payment` (KHQR) or `preparing` (COD) with non-negative numeric totals.
   - Delivered orders are terminal and cannot be modified by non-admins.
6. **Strict Timestamps & Bounds**: All `createdAt` / `updatedAt` fields must equal `request.time`. All IDs match `^[a-zA-Z0-9_\-]+$` and are <= 128 chars. All strings and arrays have explicit `.size()` limits.

## 2. "Dirty Dozen" Attack Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Product Creation**: `POST /products/hack` with no auth token.
2. **Non-Admin Category Deletion**: Signed-in verified customer attempts `DELETE /categories/hoodie`.
3. **Shadow Field Injection on User Profile**: `UPDATE /users/{uid}` adding `"isAdmin": true` or `"role": "admin"`.
4. **Cross-User PII Read**: Customer A attempts `GET /users/{customerB}/addresses/addr-home`.
5. **Order Owner Spoofing**: Customer A attempts `CREATE /orders/9999` with `"ownerId": "{customerB}"`.
6. **Order Total Poisoning**: Customer attempts `CREATE /orders/9998` with `"total": -10`.
7. **Orphan Product Reference**: Admin attempts `CREATE /products/p1` with non-existent `"categoryId": "does-not-exist"`.
8. **Invalid ID Poisoning**: Attacker attempts `CREATE /users/{uid}/addresses/bad$id!` (fails regex).
9. **Oversized String Poisoning**: Attacker attempts `UPDATE /users/{uid}` with `name` of 5,000 characters.
10. **Client-Spoofed Timestamp**: Attacker creates an order with `"createdAt": "2020-01-01T00:00:00Z"` instead of `request.time`.
11. **Terminal State Tampering**: Customer attempts `UPDATE /orders/1050` (already `delivered`) to change `status` to `paid`.
12. **Blanket Order List Scraping**: Non-admin customer runs unscoped `LIST /orders` without `where('ownerId', '==', uid)`.
