# infra/live

OpenTofu module that provisions static, CDN-backed hosting for the innbit.io draft on GCP, restricted to `europe-west1`, plus the `brevo-forward` Cloud Function used by the webinar registration form (see `app/campaigns/[slug]/page.tsx`, `components/WebinarForm.tsx`): a single root module, a partial GCS backend with a per-environment state prefix, `environment` restricted to `dev`/`stg`/`prd`. Only `dev` is provisioned in this ticket.

This project has no PDF/document downloads, so there is only a single `site` bucket/backend bucket (no second `docs` bucket or `/downloads/*` URL-map rule).

## One-time setup (not automated by this ticket)

Before the first `tofu init`/`apply` against a real GCP project, by hand:

1. Enable the required APIs: `compute.googleapis.com`, `storage.googleapis.com`, `cloudfunctions.googleapis.com`, `run.googleapis.com`, `cloudbuild.googleapis.com`, `artifactregistry.googleapis.com` (2nd-gen Cloud Functions build via Cloud Build/Artifact Registry and run on Cloud Run).
2. Create the OpenTofu state bucket (name is up to you, referenced at init time):
   ```bash
   gcloud storage buckets create gs://innbit-website-tofu-state \
     --location=europe-west1 --uniform-bucket-level-access
   gcloud storage buckets update gs://innbit-website-tofu-state --versioning
   ```
3. Authenticate locally for `tofu plan`/`apply`:
   ```bash
   gcloud auth application-default login
   ```

## Usage

```bash
cd infra/live
tofu init -backend-config="bucket=innbit-website-tofu-state" -backend-config="prefix=envs/dev"
tofu fmt -check -recursive
tofu validate
tofu plan -var-file=env/dev.tfvars
# To deploy with a real Brevo key instead of stub mode:
# tofu plan -var-file=env/dev.tfvars -var="brevo_api_key=$BREVO_API_KEY"
# tofu apply -var-file=env/dev.tfvars   # optional - proves the pipeline end-to-end on a non-prod project
```

This draft was only verified with `tofu init -backend=false`, `tofu fmt -check -recursive` and `tofu validate` - it was **not** `plan`/`apply`'d against a real GCP project (no credentials in this sandbox).

## Deploying the built site

Once applied, sync the static export into the bucket the module creates (name is in `outputs.tf`):

```bash
# From the repo root, after `npm run build`
gcloud storage rsync -r out "gs://$(tofu -chdir=infra/live output -raw site_bucket)"
```

## Deploying the Cloud Function

The `google_cloudfunctions2_function.brevo_forward` resource builds and deploys `infra/functions/brevo-forward/` directly from this module (via a zipped `archive_file` uploaded to a dedicated function-source bucket) - no separate `gcloud functions deploy` step is needed once `tofu apply` has run. After applying:

```bash
# Wire the deployed function's URL into the Next.js build:
export NEXT_PUBLIC_BREVO_FORWARD_URL="$(tofu -chdir=infra/live output -raw brevo_forward_function_url)"
```

The function starts in **stub mode** (`BREVO_API_KEY` unset/empty - see `variables.tf`'s `brevo_api_key` default). To switch it to really calling Brevo, re-apply with `-var="brevo_api_key=<real key>"` (never commit a real key to a tfvars file).

## Known limitations for this ticket

- `site_domains` defaults to a placeholder (`dev.innbit-draft.innbit.dev`); the Google-managed SSL certificate stays in `PROVISIONING` until a real domain's DNS points at `load_balancer_ip` - no domain/DNS change is part of this ticket.
- No GitHub Actions workflow is included - running `tofu` locally is sufficient for this draft; a CI pipeline is a follow-up if this moves toward production.
- The Cloud Function allows unauthenticated invocations (`roles/run.invoker` for `allUsers`) and permissive CORS (`Access-Control-Allow-Origin: *`, see `infra/functions/brevo-forward/index.js`), since the static site calls it directly from the browser with no auth of its own - the same trust model as a public contact-form endpoint. Tighten both once a real domain/origin is assigned.
- `brevo_api_key` defaults to `""` (stub mode) - this module was never `apply`'d against a real Brevo account, so the real-API code path in `infra/functions/brevo-forward/index.js` is untested beyond manual code review.
