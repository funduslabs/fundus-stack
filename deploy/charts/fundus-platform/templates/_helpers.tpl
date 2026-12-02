{{/* Chart name, `fundus-platform` unless overridden. */}}
{{- define "fundus-platform.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Name of the platform's resources: `<release>-fundus-platform`. */}}
{{- define "fundus-platform.fullname" -}}
{{- if .Values.fullnameOverride }}
{{- .Values.fullnameOverride | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- $name := default .Chart.Name .Values.nameOverride }}
{{- if contains $name .Release.Name }}
{{- .Release.Name | trunc 63 | trimSuffix "-" }}
{{- else }}
{{- printf "%s-%s" .Release.Name $name | trunc 63 | trimSuffix "-" }}
{{- end }}
{{- end }}
{{- end }}

{{/*
ConfigMap with fundus.config.yaml: `<release>-fundus-config`, from the
release name only, so product charts that depend on this chart mount the
same file (README: Adding a product).
*/}}
{{- define "fundus-platform.configMapName" -}}
{{- if gt (len .Release.Name) 49 }}
{{- fail "The release name may have at most 49 characters, so that the ConfigMap <release>-fundus-config keeps its name" }}
{{- end }}
{{- printf "%s-fundus-config" .Release.Name }}
{{- end }}

{{/* Secret with the platform's secrets: the operator's or the generated one. */}}
{{- define "fundus-platform.secretName" -}}
{{- if .Values.secrets.generate }}
{{- include "fundus-platform.suffixed" (dict "root" . "suffix" "secrets") }}
{{- else }}
{{- required "secrets.existingSecret is required (or secrets.generate for evaluation, README: Secrets)" .Values.secrets.existingSecret }}
{{- end }}
{{- end }}

{{/*
`<fullname>-<suffix>` in at most `.max` characters (63 unless given). When
it does not fit, the full name is shortened and a hash of it added, so that
the suffix always stays and names stay distinct.
*/}}
{{- define "fundus-platform.suffixed" -}}
{{- $max := int (.max | default 63) }}
{{- $fullname := include "fundus-platform.fullname" .root }}
{{- if le (add (len $fullname) (len .suffix) 1) $max }}
{{- printf "%s-%s" $fullname .suffix }}
{{- else }}
{{- $base := $fullname | trunc (int (sub $max (add (len .suffix) 8))) | trimSuffix "-" }}
{{- printf "%s-%s-%s" $base (sha256sum $fullname | trunc 6) .suffix }}
{{- end }}
{{- end }}

{{/*
Name of a bundled service: `<fullname>-<service>`. PostgreSQL's is at most
52 characters, so its StatefulSet's pod names and revision labels fit.
*/}}
{{- define "fundus-platform.bundledName" -}}
{{- include "fundus-platform.suffixed" (dict "root" .root "suffix" .service "max" (ternary 52 63 (eq .service "postgresql"))) }}
{{- end }}

{{- define "fundus-platform.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{ include "fundus-platform.selectorLabels" . }}
app.kubernetes.io/version: {{ .Values.image.tag | default .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: fundus
{{- end }}

{{- define "fundus-platform.selectorLabels" -}}
app.kubernetes.io/name: {{ include "fundus-platform.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: platform
{{- end }}

{{/* Labels of a bundled service; `.root` is the chart context. */}}
{{- define "fundus-platform.bundledLabels" -}}
helm.sh/chart: {{ printf "%s-%s" .root.Chart.Name .root.Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{ include "fundus-platform.bundledSelectorLabels" . }}
app.kubernetes.io/managed-by: {{ .root.Release.Service }}
app.kubernetes.io/part-of: fundus
{{- end }}

{{- define "fundus-platform.bundledSelectorLabels" -}}
app.kubernetes.io/name: {{ include "fundus-platform.name" .root }}
app.kubernetes.io/instance: {{ .root.Release.Name }}
app.kubernetes.io/component: {{ .service }}
{{- end }}

{{- define "fundus-platform.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "fundus-platform.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{- define "fundus-platform.image" -}}
{{- if .Values.image.digest }}
{{- printf "%s@%s" .Values.image.repository .Values.image.digest }}
{{- else }}
{{- printf "%s:%s" .Values.image.repository (.Values.image.tag | default .Chart.AppVersion) }}
{{- end }}
{{- end }}

{{/* Environment variable of a product's secret: `FUNDUS_PRODUCT_<SLUG>_<suffix>`. */}}
{{- define "fundus-platform.productEnvName" -}}
{{- printf "FUNDUS_PRODUCT_%s_%s" (.slug | upper | replace "-" "_") .suffix }}
{{- end }}

{{/*
The products of `.Values.products` as the list of `platform.products`, in
slug order: `secretRef`s become `${env:…}` references to the variables of
"fundus-platform.productEnv".
*/}}
{{- define "fundus-platform.products" -}}
{{- $products := list }}
{{- range $slug := keys .Values.products | sortAlpha }}
{{- $product := get $.Values.products $slug }}
{{- $entry := omit $product "secretRef" "webhooks" }}
{{- $_ := set $entry "slug" $slug }}
{{- $_ := set $entry "origin" (required (printf "products.%s.origin is required" $slug) $product.origin) }}
{{- if $product.secretRef }}
{{- $_ := set $entry "secret" (printf "${env:%s}" (include "fundus-platform.productEnvName" (dict "slug" $slug "suffix" "SECRET"))) }}
{{- end }}
{{- $webhooks := list }}
{{- range $index, $webhook := $product.webhooks | default list }}
{{- $item := omit $webhook "secretRef" }}
{{- $_ := required (printf "products.%s.webhooks[%d].secretRef is required" $slug $index) $webhook.secretRef }}
{{- $_ := set $item "secret" (printf "${env:%s}" (include "fundus-platform.productEnvName" (dict "slug" $slug "suffix" (printf "WEBHOOK_%d_SECRET" $index)))) }}
{{- $webhooks = append $webhooks $item }}
{{- end }}
{{- if $webhooks }}
{{- $_ := set $entry "webhooks" $webhooks }}
{{- end }}
{{- $products = append $products $entry }}
{{- end }}
{{- toJson $products }}
{{- end }}

{{/* Environment variables of the products' secrets, from their Secrets. */}}
{{- define "fundus-platform.productEnv" -}}
{{- range $slug := keys .Values.products | sortAlpha }}
{{- $product := get $.Values.products $slug }}
{{- with $product.secretRef }}
- name: {{ include "fundus-platform.productEnvName" (dict "slug" $slug "suffix" "SECRET") }}
  valueFrom:
    secretKeyRef:
      name: {{ required (printf "products.%s.secretRef.name is required" $slug) .name | quote }}
      key: {{ required (printf "products.%s.secretRef.key is required" $slug) .key | quote }}
{{- end }}
{{- range $index, $webhook := $product.webhooks | default list }}
- name: {{ include "fundus-platform.productEnvName" (dict "slug" $slug "suffix" (printf "WEBHOOK_%d_SECRET" $index)) }}
  valueFrom:
    secretKeyRef:
      name: {{ required (printf "products.%s.webhooks[%d].secretRef.name is required" $slug $index) $webhook.secretRef.name | quote }}
      key: {{ required (printf "products.%s.webhooks[%d].secretRef.key is required" $slug $index) $webhook.secretRef.key | quote }}
{{- end }}
{{- end }}
{{- end }}

{{/*
fundus.config.yaml: the `platform` section the chart derives (connections
and key rings as references to the variables of the Deployment, telemetry,
bundled services, products), with `.Values.config.platform` merged over
it, and `.Values.config.sections` beside it.
*/}}
{{- define "fundus-platform.config" -}}
{{- $platform := dict
  "database" (dict "url" "${env:PLATFORM_DATABASE_URL}" "ownerUrl" "${env:PLATFORM_DATABASE_OWNER_URL}")
  "spiceDb" (dict "presharedKey" "${env:SPICEDB_PRESHARED_KEY}")
  "valkey" (dict "url" "${env:PLATFORM_VALKEY_URL}")
  "mfa" (dict "encryptionKeys" (dict "active" "k1" "keys" (dict "k1" "${env:PLATFORM_MFA_ENCRYPTION_KEY}")))
  "webhooks" (dict "encryptionKeys" (dict "active" "k1" "keys" (dict "k1" "${env:PLATFORM_WEBHOOK_ENCRYPTION_KEY}")))
  "signingKeys" (dict "encryptionKeys" (dict "active" "k1" "keys" (dict "k1" "${env:PLATFORM_SIGNING_KEY_ENCRYPTION_KEY}")))
  "products" (include "fundus-platform.products" . | fromJsonArray)
}}
{{- if .Values.spicedb.enabled }}
{{- $_ := set $platform.spiceDb "url" (printf "http://%s:8443" (include "fundus-platform.bundledName" (dict "root" . "service" "spicedb"))) }}
{{- end }}
{{- if .Values.mailpit.enabled }}
{{- $_ := set $platform "mail" (dict "smtp" (dict "host" (include "fundus-platform.bundledName" (dict "root" . "service" "mailpit")) "port" 1025)) }}
{{- end }}
{{- if .Values.metrics.enabled }}
{{- $_ := set $platform "telemetry" (dict "prometheus" (dict "host" "0.0.0.0" "port" (int .Values.metrics.port))) }}
{{- end }}
{{- $platform = mergeOverwrite $platform (deepCopy .Values.config.platform) }}
{{- $secrets := dict
  "database.url" $platform.database.url
  "database.ownerUrl" $platform.database.ownerUrl
  "spiceDb.presharedKey" $platform.spiceDb.presharedKey
  "valkey.url" $platform.valkey.url
}}
{{- if hasKey (dig "mail" "smtp" dict $platform) "password" }}
{{- $_ := set $secrets "mail.smtp.password" $platform.mail.smtp.password }}
{{- end }}
{{- range $header, $value := dig "telemetry" "otlp" "headers" dict $platform }}
{{- $_ := set $secrets (printf "telemetry.otlp.headers.%s" $header) $value }}
{{- end }}
{{- range $ring := list "mfa" "webhooks" "signingKeys" }}
{{- range $id, $key := dig $ring "encryptionKeys" "keys" dict $platform }}
{{- $_ := set $secrets (printf "%s.encryptionKeys.keys.%s" $ring $id) $key }}
{{- end }}
{{- end }}
{{- range $path := keys $secrets | sortAlpha }}
{{- include "fundus-platform.assertReference" (dict "path" (printf "config.platform.%s" $path) "value" (get $secrets $path)) }}
{{- end }}
{{- $mode := dig "tenancy" "mode" "single" $platform }}
{{- if eq $mode "single" }}
{{- $_ := required "config.platform.baseUrl is required in single mode" $platform.baseUrl }}
{{- else }}
{{- $_ := required "config.platform.baseDomain is required in multi mode" $platform.baseDomain }}
{{- if not $platform.baseUrl }}
{{- $_ := unset $platform "baseUrl" }}
{{- end }}
{{- end }}
{{- $_ := required "config.platform.spiceDb.url is required unless spicedb.enabled" $platform.spiceDb.url }}
{{- $config := deepCopy (.Values.config.sections | default dict) }}
{{- if hasKey $config "platform" }}
{{- fail "config.sections must not hold platform; use config.platform" }}
{{- end }}
{{- $_ := set $config "platform" $platform }}
{{- toYaml $config }}
{{- end }}

{{/*
Fails unless `.value` is a secret reference, `${env:NAME}` or
`${file:/path}`: secrets never go into the ConfigMap (ADR G-0011 §3.3).
*/}}
{{- define "fundus-platform.assertReference" -}}
{{- if not (regexMatch "^\\$\\{(env:[A-Za-z_][A-Za-z0-9_]*|file:/[^}]+)\\}$" (toString .value)) }}
{{- fail (printf "%s must be a reference such as ${env:NAME} or ${file:/path}, never the secret itself (README: Secrets)" .path) }}
{{- end }}
{{- end }}

{{/* The tenant hosts the Ingress serves. */}}
{{- define "fundus-platform.ingressHosts" -}}
{{- $platform := .Values.config.platform }}
{{- $hosts := list }}
{{- if eq (dig "tenancy" "mode" "single" $platform) "multi" }}
{{- $hosts = list $platform.baseDomain (printf "*.%s" $platform.baseDomain) }}
{{- else }}
{{- $hosts = list (urlParse $platform.baseUrl).hostname }}
{{- end }}
{{- toJson $hosts }}
{{- end }}
