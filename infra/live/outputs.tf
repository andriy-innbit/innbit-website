output "environment" {
  value = local.env
}

output "site_bucket" {
  description = "GCS bucket to sync the `next build` static export into"
  value       = google_storage_bucket.site.name
}

output "load_balancer_ip" {
  description = "Global IP address to point a domain's DNS A record at once ready for cutover"
  value       = google_compute_global_address.site.address
}

output "managed_ssl_certificate_id" {
  description = "Stays in PROVISIONING until site_domains' DNS points at load_balancer_ip"
  value       = google_compute_managed_ssl_certificate.site.certificate_id
}

output "brevo_forward_function_url" {
  description = "HTTPS trigger URL for the brevo-forward Cloud Function - set NEXT_PUBLIC_BREVO_FORWARD_URL to this value once deployed (see infra/functions/brevo-forward/README.md)."
  value       = google_cloudfunctions2_function.brevo_forward.url
}
