{{/* Chart name, `service-platform` unless overridden. */}}
{{- define "service-platform.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Name of the resources: `<release>-service-platform`. */}}
{{- define "service-platform.fullname" -}}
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
The name of the gateway of the same release: `<release>-service-gateway`,
as the chart service-gateway names it.
*/}}
{{- define "service-platform.gatewayName" -}}
{{- printf "%s-service-gateway" .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
ConfigMap with fundus.config.yaml: `<release>-fundus-config`, from the
release name only, so product charts mount the same file (README of
fundus-platform: Adding a product).
*/}}
{{- define "service-platform.configMapName" -}}
{{- if gt (len .Release.Name) 49 }}
{{- fail "The release name may have at most 49 characters, so that the ConfigMap <release>-fundus-config keeps its name" }}
{{- end }}
{{- printf "%s-fundus-config" .Release.Name }}
{{- end }}

{{/* The installation's Secret (`global.fundus.secretName`, templated). */}}
{{- define "service-platform.secretName" -}}
{{- tpl (required "global.fundus.secretName is required (README of fundus-platform: Secrets)" .Values.global.fundus.secretName) . }}
{{- end }}

{{/* The issuer of the internal authority (`global.fundus.mtls.issuerRef`, its name templated). */}}
{{- define "service-platform.issuerRef" -}}
{{- $ref := deepCopy .Values.global.fundus.mtls.issuerRef }}
{{- $_ := set $ref "name" (tpl (required "global.fundus.mtls.issuerRef.name is required with global.fundus.mtls.enabled" $ref.name) .) }}
{{- toYaml $ref }}
{{- end }}

{{/*
`<fullname>-<suffix>` in at most 63 characters. When it does not fit, the
full name is shortened and a hash of it added, so that the suffix always
stays and names stay distinct.
*/}}
{{- define "service-platform.suffixed" -}}
{{- $fullname := include "service-platform.fullname" .root }}
{{- if le (add (len $fullname) (len .suffix) 1) 63 }}
{{- printf "%s-%s" $fullname .suffix }}
{{- else }}
{{- $base := $fullname | trunc (int (sub 63 (add (len .suffix) 8))) | trimSuffix "-" }}
{{- printf "%s-%s-%s" $base (sha256sum $fullname | trunc 6) .suffix }}
{{- end }}
{{- end }}

{{- define "service-platform.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{ include "service-platform.selectorLabels" . }}
app.kubernetes.io/version: {{ .Values.image.tag | default .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: fundus
{{- end }}

{{- define "service-platform.selectorLabels" -}}
app.kubernetes.io/name: {{ include "service-platform.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: platform
{{- end }}

{{- define "service-platform.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "service-platform.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{/* `.image` of `.Values`, by digest when one is set, else by tag (default `.default`). */}}
{{- define "service-platform.image" -}}
{{- if .image.digest }}
{{- printf "%s@%s" .image.repository .image.digest }}
{{- else }}
{{- printf "%s:%s" .image.repository (.image.tag | default .default) }}
{{- end }}
{{- end }}

{{/* Environment variable of a product's secret: `FUNDUS_PRODUCT_<SLUG>_<suffix>`. */}}
{{- define "service-platform.productEnvName" -}}
{{- printf "FUNDUS_PRODUCT_%s_%s" (.slug | upper | replace "-" "_") .suffix }}
{{- end }}

{{/*
The products of `.Values.products` as the list of `platform.products`, in
slug order: `secretRef`s become `${env:…}` references to the variables of
"service-platform.productEnv".
*/}}
{{- define "service-platform.products" -}}
{{- $products := list }}
{{- range $slug := keys .Values.products | sortAlpha }}
{{- $product := get $.Values.products $slug }}
{{- $entry := omit $product "secretRef" }}
{{- $_ := set $entry "slug" $slug }}
{{- $_ := set $entry "origin" (required (printf "products.%s.origin is required" $slug) $product.origin) }}
{{- if $product.secretRef }}
{{- $_ := set $entry "secret" (printf "${env:%s}" (include "service-platform.productEnvName" (dict "slug" $slug "suffix" "SECRET"))) }}
{{- end }}
{{- $products = append $products $entry }}
{{- end }}
{{- toJson $products }}
{{- end }}

{{/* Environment variables of the products' secrets, from their Secrets. */}}
{{- define "service-platform.productEnv" -}}
{{- range $slug := keys .Values.products | sortAlpha }}
{{- $product := get $.Values.products $slug }}
{{- with $product.secretRef }}
- name: {{ include "service-platform.productEnvName" (dict "slug" $slug "suffix" "SECRET") }}
  valueFrom:
    secretKeyRef:
      name: {{ required (printf "products.%s.secretRef.name is required" $slug) .name | quote }}
      key: {{ required (printf "products.%s.secretRef.key is required" $slug) .key | quote }}
{{- end }}
{{- end }}
{{- end }}

{{/* Name of the environment variable that holds the signing secret of an internal subscriber. */}}
{{- define "service-platform.subscriberEnvName" -}}
{{- printf "FUNDUS_SUBSCRIBER_%s_SECRET" (. | upper | replace "-" "_") }}
{{- end }}

{{/*
The internal subscribers of `.Values.internalSubscribers` as the list of
`platform.internalSubscribers`, in name order: `secretRef`s become `${env:…}`
references to the variables of "service-platform.subscriberEnv".
*/}}
{{- define "service-platform.internalSubscribers" -}}
{{- $subscribers := list }}
{{- range $name := keys .Values.internalSubscribers | sortAlpha }}
{{- $subscriber := get $.Values.internalSubscribers $name }}
{{- $entry := omit $subscriber "secretRef" }}
{{- $_ := required (printf "internalSubscribers.%s.secretRef is required" $name) $subscriber.secretRef }}
{{- $_ := set $entry "name" $name }}
{{- $_ := set $entry "secret" (printf "${env:%s}" (include "service-platform.subscriberEnvName" $name)) }}
{{- $subscribers = append $subscribers $entry }}
{{- end }}
{{- toJson $subscribers }}
{{- end }}

{{/* Environment variables of the internal subscribers' signing secrets, from their Secrets. */}}
{{- define "service-platform.subscriberEnv" -}}
{{- range $name := keys .Values.internalSubscribers | sortAlpha }}
{{- $subscriber := get $.Values.internalSubscribers $name }}
- name: {{ include "service-platform.subscriberEnvName" $name }}
  valueFrom:
    secretKeyRef:
      name: {{ required (printf "internalSubscribers.%s.secretRef.name is required" $name) $subscriber.secretRef.name | quote }}
      key: {{ required (printf "internalSubscribers.%s.secretRef.key is required" $name) $subscriber.secretRef.key | quote }}
{{- end }}
{{- end }}

{{/*
fundus.config.yaml: the `platform` section the chart derives (connections
as references to the variables of the Deployment, the master key file,
telemetry, products, the mail service, the gateway in front of it, its way
out and mutual TLS), with `.Values.config.platform` merged over it, and
`.Values.config.sections` beside it. `{{ … }}` in values is rendered, e.g.
`{{ .Release.Name }}` in the address of a bundled service.
*/}}
{{- define "service-platform.config" -}}
{{- $mtls := .Values.global.fundus.mtls.enabled }}
{{- $gateway := include "service-platform.gatewayName" . }}
{{- $platform := dict
  "database" (dict "url" "${env:PLATFORM_DATABASE_URL}" "ownerUrl" "${env:PLATFORM_DATABASE_OWNER_URL}")
  "spiceDb" (dict "presharedKey" "${env:SPICEDB_PRESHARED_KEY}")
  "valkey" (dict "url" "${env:PLATFORM_VALKEY_URL}")
  "keyManagement" (dict "type" "file" "active" "k1" "keys" (dict "k1" "/etc/fundus-master-key/master-key"))
  "products" (include "service-platform.products" . | fromJsonArray)
  "internalSubscribers" (include "service-platform.internalSubscribers" . | fromJsonArray)
  "wayOut" (dict "url" (printf "%s://%s-way-out:3001" (ternary "https" "http" $mtls) $gateway))
  "http" (dict "trustedProxies" (.Values.global.fundus.clusterNetworks | default list))
  "mail" (dict "service" (dict
    "url" (tpl (required "mailService.url is required: the URL of the mail service (README of fundus-platform: Mail)" .Values.mailService.url) .)
    "secret" "${env:PLATFORM_MAIL_SIGNING_SECRET}"))
}}
{{- if .Values.metrics.enabled }}
{{- $_ := set $platform "telemetry" (dict "prometheus" (dict "host" "0.0.0.0" "port" (int .Values.metrics.port))) }}
{{- end }}
{{- if $mtls }}
{{- $_ := set $platform.http "tls" (dict "certificateFile" "/etc/fundus-tls/tls.crt" "privateKeyFile" "/etc/fundus-tls/tls.key" "authorityFile" "/etc/fundus-tls/ca.crt") }}
{{- $_ := set $platform "internalAddress" (printf "%s:%d" (include "service-platform.fullname" .) (int .Values.service.port)) }}
{{- end }}
{{- $platform = mergeOverwrite $platform (tpl (toYaml (deepCopy .Values.config.platform)) . | fromYaml) }}
{{- $secrets := dict
  "database.url" $platform.database.url
  "database.ownerUrl" $platform.database.ownerUrl
  "spiceDb.presharedKey" $platform.spiceDb.presharedKey
  "valkey.url" $platform.valkey.url
}}
{{- $_ := set $secrets "mail.service.secret" $platform.mail.service.secret }}
{{- range $header, $value := dig "telemetry" "otlp" "headers" dict $platform }}
{{- $_ := set $secrets (printf "telemetry.otlp.headers.%s" $header) $value }}
{{- end }}
{{- if hasKey $platform.keyManagement "token" }}
{{- $_ := set $secrets "keyManagement.token" $platform.keyManagement.token }}
{{- end }}
{{- range $path := keys $secrets | sortAlpha }}
{{- include "service-platform.assertReference" (dict "path" (printf "config.platform.%s" $path) "value" (get $secrets $path)) }}
{{- end }}
{{- $_ := required "config.platform.spiceDb.url is required" $platform.spiceDb.url }}
{{- $config := tpl (toYaml (deepCopy (.Values.config.sections | default dict))) . | fromYaml }}
{{- if hasKey $config "platform" }}
{{- fail "config.sections must not hold platform; use config.platform" }}
{{- end }}
{{- $_ := set $config "platform" $platform }}
{{- toYaml $config }}
{{- end }}

{{/*
Fails unless `.value` is a secret reference, `${env:NAME}` or
`${file:/path}`: secrets never go into the ConfigMap.
*/}}
{{- define "service-platform.assertReference" -}}
{{- if not (regexMatch "^\\$\\{(env:[A-Za-z_][A-Za-z0-9_]*|file:/[^}]+)\\}$" (toString .value)) }}
{{- fail (printf "%s must be a reference such as ${env:NAME} or ${file:/path}, never the secret itself (README of fundus-platform: Secrets)" .path) }}
{{- end }}
{{- end }}

{{/* The Secret of the signing secret of the mail service: `mailService.secretRef.name`, else the installation's. */}}
{{- define "service-platform.mailServiceSecretName" -}}
{{- with .Values.mailService.secretRef.name }}{{ tpl . $ }}{{ else }}{{ include "service-platform.secretName" . }}{{ end }}
{{- end }}
