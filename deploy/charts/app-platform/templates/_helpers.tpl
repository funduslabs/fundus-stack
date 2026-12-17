{{/* Chart name, `app-platform` unless overridden. */}}
{{- define "app-platform.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Name of the resources: `<release>-app-platform`. */}}
{{- define "app-platform.fullname" -}}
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

{{- define "app-platform.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{ include "app-platform.selectorLabels" . }}
app.kubernetes.io/version: {{ .Values.image.tag | default .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: fundus
{{- end }}

{{- define "app-platform.selectorLabels" -}}
app.kubernetes.io/name: {{ include "app-platform.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: host
{{- end }}

{{- define "app-platform.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "app-platform.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{- define "app-platform.image" -}}
{{- if .Values.image.digest }}
{{- printf "%s@%s" .Values.image.repository .Values.image.digest }}
{{- else }}
{{- printf "%s:%s" .Values.image.repository (.Values.image.tag | default .Chart.AppVersion) }}
{{- end }}
{{- end }}

{{/*
The `appPlatform` section of its fundus.config.yaml: with mutual TLS the
files of its certificate of the internal authority, which is also the only
authority of its clients (the gateway).
*/}}
{{- define "app-platform.config" -}}
{{- $section := dict "logLevel" .Values.logLevel }}
{{- if .Values.global.fundus.mtls.enabled }}
{{- $_ := set $section "tls" (dict "certificateFile" "/etc/fundus-tls/tls.crt" "privateKeyFile" "/etc/fundus-tls/tls.key" "authorityFile" "/etc/fundus-tls/ca.crt") }}
{{- end }}
{{- toYaml (dict "appPlatform" $section) }}
{{- end }}
