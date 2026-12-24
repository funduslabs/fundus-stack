{{/* Chart name, `fundus-platform` unless overridden. */}}
{{- define "fundus-platform.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Name of the shared resources: `<release>-fundus-platform`. */}}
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

{{/* The installation's Secret (`global.fundus.secretName`, templated). */}}
{{- define "fundus-platform.secretName" -}}
{{- tpl (required "global.fundus.secretName is required (README: Secrets)" .Values.global.fundus.secretName) . }}
{{- end }}

{{/* The pods of a deployable of the release, by the name of its chart. */}}
{{- define "fundus-platform.deployableSelector" -}}
app.kubernetes.io/name: {{ .name }}
app.kubernetes.io/instance: {{ .root.Release.Name }}
{{- end }}

{{- define "fundus-platform.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{ include "fundus-platform.selectorLabels" . }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: fundus
{{- end }}

{{- define "fundus-platform.selectorLabels" -}}
app.kubernetes.io/name: {{ include "fundus-platform.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: shared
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

{{/*
The hosts the Ingress serves: the addresses of the tenants (`ingress.hosts`,
wildcards allowed, and `setup.address` of service-platform), the host
name of its operator address, a domain of its own that belongs to no
tenant, and those of the services with an address of their own
(`serviceAddresses`). Ports are not part of an Ingress host.
*/}}
{{- define "fundus-platform.ingressHosts" -}}
{{- $platform := dig "config" "platform" dict (index .Values "service-platform") }}
{{- $hosts := list }}
{{- range .Values.ingress.hosts }}
{{- $hosts = append $hosts (first (splitList ":" .)) }}
{{- end }}
{{- $setupAddress := dig "setup" "address" "" $platform }}
{{- if $setupAddress }}
{{- $hosts = append $hosts (first (splitList ":" $setupAddress)) }}
{{- end }}
{{- $operatorAddress := dig "operatorAddress" "" $platform }}
{{- if $operatorAddress }}
{{- $hosts = append $hosts (first (splitList ":" $operatorAddress)) }}
{{- end }}
{{- range (dig "serviceAddresses" list $platform) }}
{{- $hosts = append $hosts (first (splitList ":" .host)) }}
{{- end }}
{{- toJson (uniq $hosts) }}
{{- end }}
