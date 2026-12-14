locals {
  env    = var.environment
  prefix = "innbit-website-${local.env}"

  labels = {
    project     = "innbit-website"
    environment = local.env
    managed_by  = "opentofu"
  }
}

# ---------------------------------------------------------------------------
# Storage: a single bucket for the Next.js static export, served publicly
# through the Load Balancer below. This project has no PDF/document
# downloads, so there is no second "docs" bucket - a dedicated
# "/downloads/*" URL-map rule isn't needed here.
# ---------------------------------------------------------------------------
resource "google_storage_bucket" "site" {
  name                        = "${var.project_id}-site-${local.env}"
  location                    = var.region
  uniform_bucket_level_access = true
  force_destroy               = local.env != "prd"
  labels                      = local.labels
}

resource "google_storage_bucket_iam_member" "site_public_read" {
  bucket = google_storage_bucket.site.name
  role   = "roles/storage.objectViewer"
  member = "allUsers"
}

# ---------------------------------------------------------------------------
# Edge: Cloud CDN backend bucket for the site bucket above.
# ---------------------------------------------------------------------------
resource "google_compute_backend_bucket" "site" {
  name        = "${local.prefix}-site-backend"
  description = "Static site build output (next build)"
  bucket_name = google_storage_bucket.site.name
  enable_cdn  = true

  cdn_policy {
    cache_mode  = "CACHE_ALL_STATIC"
    default_ttl = 3600
    client_ttl  = 3600
    max_ttl     = 86400
  }
}

# ---------------------------------------------------------------------------
# Routing: everything serves from the single site bucket (default service
# only - no path-based routing needed without a second bucket).
# ---------------------------------------------------------------------------
resource "google_compute_url_map" "site" {
  name            = "${local.prefix}-url-map"
  default_service = google_compute_backend_bucket.site.id
}

resource "google_compute_managed_ssl_certificate" "site" {
  name = "${local.prefix}-cert"

  managed {
    domains = var.site_domains
  }
}

resource "google_compute_target_https_proxy" "site" {
  name             = "${local.prefix}-https-proxy"
  url_map          = google_compute_url_map.site.id
  ssl_certificates = [google_compute_managed_ssl_certificate.site.id]
}

resource "google_compute_global_address" "site" {
  name = "${local.prefix}-ip"
}

resource "google_compute_global_forwarding_rule" "https" {
  name                  = "${local.prefix}-https-fr"
  target                = google_compute_target_https_proxy.site.id
  port_range            = "443"
  ip_address            = google_compute_global_address.site.id
  load_balancing_scheme = "EXTERNAL_MANAGED"
}

# Plain-HTTP requests are redirected to HTTPS rather than served directly.
resource "google_compute_url_map" "redirect_to_https" {
  name = "${local.prefix}-http-redirect"

  default_url_redirect {
    https_redirect = true
    strip_query    = false
  }
}

resource "google_compute_target_http_proxy" "redirect_to_https" {
  name    = "${local.prefix}-http-proxy"
  url_map = google_compute_url_map.redirect_to_https.id
}

resource "google_compute_global_forwarding_rule" "http" {
  name                  = "${local.prefix}-http-fr"
  target                = google_compute_target_http_proxy.redirect_to_https.id
  port_range            = "80"
  ip_address            = google_compute_global_address.site.id
  load_balancing_scheme = "EXTERNAL_MANAGED"
}

# ---------------------------------------------------------------------------
# Cloud Function: forwards webinar/contact form submissions to Brevo,
# keeping the Brevo API key server-side (see
# infra/functions/brevo-forward/README.md for the full contract and
# stub-vs-real mode behaviour). 2nd-gen Cloud Functions run on Cloud Run
# under the hood, and europe-west1 is a valid/available region for both, so
# this stays within the ticket's single-region restriction.
# ---------------------------------------------------------------------------
resource "google_storage_bucket" "function_source" {
  name                        = "${var.project_id}-function-source-${local.env}"
  location                    = var.region
  uniform_bucket_level_access = true
  force_destroy               = local.env != "prd"
  labels                      = local.labels
}

data "archive_file" "brevo_forward" {
  type        = "zip"
  source_dir  = "${path.module}/../functions/brevo-forward"
  output_path = "${path.module}/.build/brevo-forward.zip"
  excludes    = ["node_modules", "test"]
}

resource "google_storage_bucket_object" "brevo_forward_source" {
  name   = "brevo-forward/${data.archive_file.brevo_forward.output_md5}.zip"
  bucket = google_storage_bucket.function_source.name
  source = data.archive_file.brevo_forward.output_path
}

resource "google_cloudfunctions2_function" "brevo_forward" {
  name     = "${local.prefix}-brevo-forward"
  location = var.region
  labels   = local.labels

  build_config {
    runtime     = "nodejs20"
    entry_point = "brevoForward"

    source {
      storage_source {
        bucket = google_storage_bucket.function_source.name
        object = google_storage_bucket_object.brevo_forward_source.name
      }
    }
  }

  service_config {
    max_instance_count             = 5
    available_memory               = "256M"
    timeout_seconds                = 30
    ingress_settings               = "ALLOW_ALL"
    all_traffic_on_latest_revision = true

    environment_variables = {
      # Empty by default (see variables.tf) - the function runs in stub
      # mode until a real key is supplied.
      BREVO_API_KEY = var.brevo_api_key
    }
  }
}

# The static site calls this function directly from the browser with no
# auth of its own, so unauthenticated invocations have to be allowed - the
# same trust model as a public contact-form endpoint (documented as
# acceptable for this draft; see infra/live/README.md).
resource "google_cloud_run_service_iam_member" "brevo_forward_public_invoker" {
  location = google_cloudfunctions2_function.brevo_forward.location
  service  = google_cloudfunctions2_function.brevo_forward.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
