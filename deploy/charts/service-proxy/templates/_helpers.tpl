{{/* Chart name, `service-proxy` unless overridden. */}}
{{- define "service-proxy.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Name of the resources: `<release>-service-proxy`. */}}
{{- define "service-proxy.fullname" -}}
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

{{/* The Service of the way out: `<fullname>-way-out`, as the platform's `wayOut.url` names it. */}}
{{- define "service-proxy.wayOutName" -}}
{{- printf "%s-way-out" (include "service-proxy.fullname" . | trunc 55 | trimSuffix "-") }}
{{- end }}

{{/* The platform of the same release: `<release>-service-platform`, as the chart service-platform names it. */}}
{{- define "service-proxy.platformName" -}}
{{- printf "%s-service-platform" .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* The Service of app-platform of the release, which serves the host page. */}}
{{- define "service-proxy.appPlatformName" -}}
{{- printf "%s-app-platform" .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* The installation's Secret (`global.fundus.secretName`, templated). */}}
{{- define "service-proxy.secretName" -}}
{{- tpl (required "global.fundus.secretName is required (README of fundus-platform: Secrets)" .Values.global.fundus.secretName) . }}
{{- end }}

{{- define "service-proxy.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{ include "service-proxy.selectorLabels" . }}
app.kubernetes.io/version: {{ .Values.image.tag | default .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: fundus
{{- end }}

{{- define "service-proxy.selectorLabels" -}}
app.kubernetes.io/name: {{ include "service-proxy.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: proxy
{{- end }}

{{- define "service-proxy.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "service-proxy.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{- define "service-proxy.image" -}}
{{- if .Values.image.digest }}
{{- printf "%s@%s" .Values.image.repository .Values.image.digest }}
{{- else }}
{{- printf "%s:%s" .Values.image.repository (.Values.image.tag | default .Chart.AppVersion) }}
{{- end }}
{{- end }}

{{/*
fundus.config.yaml of the proxy: the `proxy` section the chart derives
(the platform of the release, its Valkey, mutual TLS with the internal
authority, the way out and the durations), with `.Values.config.proxy`
merged over it. `{{ … }}` in values is rendered.
*/}}
{{- define "service-proxy.config" -}}
{{- $mtls := .Values.global.fundus.mtls.enabled }}
{{- $networks := .Values.global.fundus.clusterNetworks | default list }}
{{- if not $networks }}
{{- fail "global.fundus.clusterNetworks is required: the pod, service and node networks of the cluster, which the way out never reaches (README of fundus-platform: Global values)" }}
{{- end }}
{{- $proxy := dict
  "platformUrl" (printf "%s://%s:3000" (ternary "https" "http" $mtls) (include "service-proxy.platformName" .))
  "appPlatformUrl" (printf "%s://%s:8080" (ternary "https" "http" $mtls) (include "service-proxy.appPlatformName" .))
  "valkey" (dict "url" "${env:PROXY_VALKEY_URL}")
  "wayOut" (dict
    "port" 3001
    "clusterNetworks" $networks
    "blockedNetworks" .Values.wayOut.blockedNetworks
    "shouldBlockPrivateNetworks" .Values.wayOut.shouldBlockPrivateNetworks
    "nat64Prefixes" .Values.wayOut.nat64Prefixes)
  "durations" (deepCopy .Values.durations)
}}
{{- if $mtls }}
{{- $_ := set $proxy "tls" (dict "certificateFile" "/etc/fundus-tls/tls.crt" "privateKeyFile" "/etc/fundus-tls/tls.key" "authorityFile" "/etc/fundus-tls/ca.crt") }}
{{- end }}
{{- $proxy = mergeOverwrite $proxy (tpl (toYaml (deepCopy .Values.config.proxy)) . | fromYaml) }}
{{- toYaml (dict "proxy" $proxy) }}
{{- end }}
