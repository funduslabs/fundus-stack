{{/* Chart name, `service-smtp-mail` unless overridden. */}}
{{- define "service-smtp-mail.name" -}}
{{- default .Chart.Name .Values.nameOverride | trunc 63 | trimSuffix "-" }}
{{- end }}

{{/* Name of the service's resources: `<release>-service-smtp-mail`. */}}
{{- define "service-smtp-mail.fullname" -}}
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

{{/* `<fullname>-<suffix>` in at most 63 characters, the suffix always kept. */}}
{{- define "service-smtp-mail.suffixed" -}}
{{- $fullname := include "service-smtp-mail.fullname" .root }}
{{- if le (add (len $fullname) (len .suffix) 1) 63 }}
{{- printf "%s-%s" $fullname .suffix }}
{{- else }}
{{- $base := $fullname | trunc (int (sub 63 (add (len .suffix) 8))) | trimSuffix "-" }}
{{- printf "%s-%s-%s" $base (sha256sum $fullname | trunc 6) .suffix }}
{{- end }}
{{- end }}

{{- define "service-smtp-mail.labels" -}}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version | replace "+" "_" | trunc 63 | trimSuffix "-" }}
{{ include "service-smtp-mail.selectorLabels" . }}
app.kubernetes.io/version: {{ .Values.image.tag | default .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
app.kubernetes.io/part-of: fundus
{{- end }}

{{- define "service-smtp-mail.selectorLabels" -}}
app.kubernetes.io/name: {{ include "service-smtp-mail.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/component: smtp-mail
{{- end }}

{{- define "service-smtp-mail.serviceAccountName" -}}
{{- if .Values.serviceAccount.create }}
{{- default (include "service-smtp-mail.fullname" .) .Values.serviceAccount.name }}
{{- else }}
{{- default "default" .Values.serviceAccount.name }}
{{- end }}
{{- end }}

{{- define "service-smtp-mail.image" -}}
{{- if .Values.image.digest }}
{{- printf "%s@%s" .Values.image.repository .Values.image.digest }}
{{- else }}
{{- printf "%s:%s" .Values.image.repository (.Values.image.tag | default .Chart.AppVersion) }}
{{- end }}
{{- end }}

{{/*
The Secret with the service's secrets: `secrets.existingSecret`, else the
installation's Secret `global.fundus.secretName` of the platform chart, which
includes this one. `{{ … }}` is rendered.
*/}}
{{- define "service-smtp-mail.secretName" -}}
{{- $name := .Values.secrets.existingSecret | default (dig "fundus" "secretName" "" (.Values.global | default dict)) }}
{{- tpl (required "secrets.existingSecret is required: the Secret with the service's secrets (README: Secrets)" $name) . }}
{{- end }}

{{/* The environment variables of the service's secrets, by the key of `secrets.keys` they come from. */}}
{{- define "service-smtp-mail.secretEnv" -}}
{{- $env := dict "MAIL_SIGNING_SECRET" .Values.secrets.keys.signingSecret }}
{{- if .Values.config.smtp.user }}
{{- $_ := set $env "SMTP_PASSWORD" .Values.secrets.keys.smtpPassword }}
{{- end }}
{{- toJson $env }}
{{- end }}

{{/*
The entry `extensions.smtp-mail` of fundus.config.yaml from `config`, its
secrets as references to the variables of the Deployment.
*/}}
{{- define "service-smtp-mail.section" -}}
{{- $config := .Values.config }}
{{- $smtp := dict
  "host" (tpl (required "config.smtp.host is required: the host name of the SMTP server" $config.smtp.host) .)
  "port" (int $config.smtp.port)
  "tls" $config.smtp.tls
  "isTlsRequired" $config.smtp.isTlsRequired
}}
{{- if $config.smtp.user }}
{{- $_ := set $smtp "user" $config.smtp.user }}
{{- $_ := set $smtp "password" "${env:SMTP_PASSWORD}" }}
{{- end }}
{{- $telemetry := deepCopy ($config.telemetry | default dict) }}
{{- $_ := set $telemetry "prometheus" (dict "host" (ternary "0.0.0.0" "127.0.0.1" .Values.metrics.enabled) "port" (int .Values.metrics.port)) }}
{{- $section := dict
  "logLevel" $config.logLevel
  "signingSecret" "${env:MAIL_SIGNING_SECRET}"
  "smtp" $smtp
  "telemetry" $telemetry
}}
{{- toYaml (dict "extensions" (dict "smtp-mail" $section)) }}
{{- end }}
