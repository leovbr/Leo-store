# LEOOSTORE — R2 asset storage rollout

## What this change does
- Adds admin-only Worker endpoints for image upload and delete in Cloudflare R2.
- Routes Catalog Admin image-library uploads, product icons, currency icons, game icons, game checkout banners, and homepage promo banners through the Worker.
- Keeps a compatibility fallback to Supabase Storage until the R2 binding and public domain are configured.
- Keeps image URL metadata in existing Supabase tables; only image binary files move to R2.
- Protects images referenced by games, products, promos, and image-scale overrides from deletion.

## Required Cloudflare setup (not performed by this repository change)
1. Create an R2 bucket named `leoostore-assets`.
2. Attach the public custom domain `assets.leoostore.id` to the bucket. The DNS zone for `leoostore.id` must be active in the same Cloudflare account.
3. Add this binding to `wrangler.toml`:
   ```toml
   [[r2_buckets]]
   binding = "ASSETS_BUCKET"
   bucket_name = "leoostore-assets"
   ```
4. Add this Worker variable inside the existing `[vars]` section:
   ```toml
   R2_PUBLIC_BASE_URL = "https://assets.leoostore.id"
   ```
   Do not create a second `[vars]` section.
5. Deploy the Worker. Until steps 1–4 are complete, catalogue uploads intentionally fall back to Supabase so the admin workflow remains available.

## Scope
This rollout covers uploads from Catalog Admin: image library, product icons, currency icons, game icons, game checkout banners, and homepage promo banners. Chat attachments, account listing photos, article thumbnails, and existing Supabase objects are not migrated.

## Existing files
Existing Supabase image URLs continue to work. No Storage object is deleted or bulk-migrated. Migrate old objects only after R2 is configured and each replacement URL is verified on the public site.
