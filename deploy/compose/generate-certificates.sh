#!/bin/sh
# Creates the internal certificate authority of the compose setup and the
# certificates of mutual TLS inside it, in ./certificates next to this
# script (README: Mutual TLS). The authority is created once and kept; every
# run issues new certificates, which the platform and the gateway pick up
# within a minute without a restart. Further arguments issue a server and
# client certificate for each named product (DNS names: the name,
# host.docker.internal and localhost).
#
#   ./generate-certificates.sh            # the platform, the gateway and app-platform
#   ./generate-certificates.sh example    # also certificates/products/example
set -eu

cd "$(dirname "$0")"
umask 077
dir=certificates
days=90
mkdir -p "$dir/authority"

if [ ! -e "$dir/authority/ca.key" ]; then
  openssl req -x509 -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -pkeyopt ec_param_enc:named_curve -nodes \
    -keyout "$dir/authority/ca.key" -out "$dir/authority/ca.crt" -days 3650 \
    -subj "/CN=Fundus compose internal authority" \
    -addext "basicConstraints=critical,CA:TRUE,pathlen:0" \
    -addext "keyUsage=critical,keyCertSign,cRLSign" 2> /dev/null
  echo "Created the internal authority $dir/authority/ca.crt"
fi

# issue <folder> <common name> <extended key usage> <DNS names, comma-separated>
issue() {
  target="$dir/$1"
  mkdir -p "$target"
  extensions=$(mktemp)
  request=$(mktemp)
  san=$(printf 'DNS:%s' "$4" | sed 's/,/,DNS:/g')
  printf 'basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=%s\nsubjectAltName=%s\n' \
    "$3" "$san" > "$extensions"
  openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-256 -pkeyopt ec_param_enc:named_curve -nodes \
    -keyout "$target/tls.key.next" -out "$request" -subj "/CN=$2" 2> /dev/null
  openssl x509 -req -in "$request" -CA "$dir/authority/ca.crt" -CAkey "$dir/authority/ca.key" \
    -CAcreateserial -CAserial "$dir/authority/ca.srl" -days "$days" -sha256 -extfile "$extensions" \
    -out "$target/tls.crt.next" 2> /dev/null
  rm -f "$extensions" "$request"
  # The containers run as another user than the files' owner; only the
  # authority's key stays readable by its owner alone.
  chmod 644 "$target/tls.key.next" "$target/tls.crt.next"
  chmod 755 "$dir" "$target"
  cp "$dir/authority/ca.crt" "$target/ca.crt.next"
  chmod 644 "$target/ca.crt.next"
  # Replaced one by one: a service that reads a key and a certificate that
  # do not belong together keeps its files and reads them again later.
  mv "$target/ca.crt.next" "$target/ca.crt"
  mv "$target/tls.key.next" "$target/tls.key"
  mv "$target/tls.crt.next" "$target/tls.crt"
  echo "Issued $target/tls.crt for $2, valid for $days days"
}

issue platform service-platform serverAuth,clientAuth platform
issue gateway service-gateway serverAuth,clientAuth gateway
issue app-platform app-platform serverAuth app-platform
for product in "$@"; do
  issue "products/$product" "$product" serverAuth,clientAuth "$product,host.docker.internal,localhost"
done
