{{/* Chart name, `service-gateway` unless overridden. */}}
{{- define "service-gateway.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Name of the resources: `<release>-service-gateway`. */}}
{{- define "service-gateway.fullname" -}}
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
{{- define "service-gateway.wayOutName" -}}
{{- printf "%s-way-out" (include "service-gateway.fullname" . | trunc 55 | trimSuffix "-") }}
{{- end }}

{{/* The platform of the same release: `<release>-service-platform`, as the chart service-platform names it. */}}
{{- define "service-gateway.platformName" -}}
{{- printf "%s-service-platform" .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/*
The Service of app-platform of the release, which serves the host page.
Plain HTTP, closed to all but the gateway by its NetworkPolicy, for now:
app-platform moves to mutual TLS with the internal authority (FUN-157, part D).
*/}}
{{- define "service-gateway.appPlatformName" -}}
{{- printf "%s-app-platform" .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* The installation's Secret (`global.fundus.secretName`, templated). */}}
{{- define "service-gateway.secretName" -}}
{{- tpl (required "global.fundus.secretName is required (README of fundus-platform: Secrets)" .Values.global.fundus.secretName) . }}
{{- end }}

{{- define "service-gateway.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{ include "service-gateway.selectorLabels" . }}
app.kubernetes.io/version: {{ .Values.image.tag | default .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: fundus
{{- end }}

{{- define "service-gateway.selectorLabels" -}}
app.kubernetes.io/name: {{ include "service-gateway.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: gateway
{{- end }}

{{- define "service-gateway.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "service-gateway.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{- define "service-gateway.image" -}}
{{- if .Values.image.digest }}
{{- printf "%s@%s" .Values.image.repository .Values.image.digest }}
{{- else }}
{{- printf "%s:%s" .Values.image.repository (.Values.image.tag | default .Chart.AppVersion) }}
{{- end }}
{{- end }}

{{/*
fundus.config.yaml of the gateway: the `gateway` section the chart derives
(the platform of the release, its Valkey, mutual TLS with the internal
authority, the way out and the durations), with `.Values.config.gateway`
merged over it. `{{ … }}` in values is rendered.
*/}}
{{- define "service-gateway.config" -}}
{{- $mtls := .Values.global.fundus.mtls.enabled }}
{{- $networks := .Values.global.fundus.clusterNetworks | default list }}
{{- if not $networks }}
{{- fail "global.fundus.clusterNetworks is required: the pod, service and node networks of the cluster, which the way out never reaches (README of fundus-platform: Global values)" }}
{{- end }}
{{- $gateway := dict
  "platformUrl" (printf "%s://%s:3000" (ternary "https" "http" $mtls) (include "service-gateway.platformName" .))
  "appPlatformUrl" (printf "http://%s:8080" (include "service-gateway.appPlatformName" .))
  "valkey" (dict "url" "${env:GATEWAY_VALKEY_URL}")
  "wayOut" (dict
    "port" 3001
    "clusterNetworks" $networks
    "blockedNetworks" .Values.wayOut.blockedNetworks
    "blockPrivateNetworks" .Values.wayOut.blockPrivateNetworks
    "nat64Prefixes" .Values.wayOut.nat64Prefixes)
  "durations" (deepCopy .Values.durations)
}}
{{- if $mtls }}
{{- $_ := set $gateway "tls" (dict "certificateFile" "/etc/fundus-tls/tls.crt" "privateKeyFile" "/etc/fundus-tls/tls.key" "authorityFile" "/etc/fundus-tls/ca.crt") }}
{{- end }}
{{- $gateway = mergeOverwrite $gateway (tpl (toYaml (deepCopy .Values.config.gateway)) . | fromYaml) }}
{{- toYaml (dict "gateway" $gateway) }}
{{- end }}
