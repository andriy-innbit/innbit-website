variable "project_id" {
  description = "GCP project that hosts this environment"
  type        = string
  default     = "innbit-website"
}

variable "region" {
  description = "Region for the Cloud Storage buckets and the Cloud Function. The Load Balancer/CDN itself is global, but this ticket restricts the project to a single GCP region."
  type        = string
  default     = "europe-west1"

  validation {
    condition     = var.region == "europe-west1"
    error_message = "This project is restricted to europe-west1 (ticket requirement)."
  }
}

variable "environment" {
  description = "Environment name: dev | stg | prd. Only dev is provisioned in this ticket."
  type        = string
  validation {
    condition     = contains(["dev", "stg", "prd"], var.environment)
    error_message = "environment must be one of dev, stg, prd."
  }
}

variable "site_domains" {
  description = "Domains the Google-managed SSL certificate should cover. A placeholder until a real domain/subdomain is assigned - the certificate stays in PROVISIONING until its domain's DNS points at the Load Balancer's IP."
  type        = list(string)
  default     = ["dev.innbit-draft.innbit.dev"]
}

variable "brevo_api_key" {
  description = "Brevo (Sendinblue) API key, passed to the brevo-forward Cloud Function as the BREVO_API_KEY env var. Left empty by default so the function runs in stub mode (see infra/functions/brevo-forward/README.md) until a real key is supplied via -var or a tfvars file that is NOT committed."
  type        = string
  sensitive   = true
  default     = ""
}
