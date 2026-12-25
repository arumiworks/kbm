/** Merapikan endpoint B2 yang disalin dengan https:// atau garis miring, lalu mengambil wilayahnya. */
export function alamatB2(endpoint: string) {
  const host = endpoint.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '')
  return { host, wilayah: host.split('.')[1] }
}
