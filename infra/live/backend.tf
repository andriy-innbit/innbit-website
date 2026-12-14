# Partial backend configuration. The state prefix is chosen per environment
# at init time so one root module serves dev / stg / prd:
#
#   tofu init -backend-config="bucket=innbit-website-tofu-state" \
#             -backend-config="prefix=envs/dev"
#
# Only `envs/dev` is actually used in this ticket - stg/prd are left for a
# later decision.
terraform {
  backend "gcs" {}
}
