# kind's node image for the self-hosted runner. A job container is a Sysbox
# container, where the fd-based mount API of util-linux 2.39 and newer is denied
# (nestybox/sysbox#1060). This makes the node use the classic mount(2) call:
# in the entrypoint, in systemd's services (kubelet, containerd) and in kind's
# container hook, which runs without any of that environment.
# Copied from fundus-iac kind/Dockerfile; its docs/runbooks/runner.md says how
# a workflow uses it.
FROM kindest/node:v1.37.0@sha256:a1ed56cfb0e7b93589bdf97c8cd566405a265939e3620fc4f5de89adff580ae5

ENV LIBMOUNT_FORCE_MOUNT2=always
RUN mkdir -p /etc/systemd/system.conf.d \
  && printf '[Manager]\nDefaultEnvironment=LIBMOUNT_FORCE_MOUNT2=always\n' >/etc/systemd/system.conf.d/10-classic-mount.conf \
  && sed -i '1a export LIBMOUNT_FORCE_MOUNT2=always' /kind/bin/mount-product-files.sh
