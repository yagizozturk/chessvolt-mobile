// Metro asset'leri require edildiğinde bir asset id (number) döner. metro.config.js "wasm"ı asset sayar.
declare module "*.wasm" {
  const asset: number;
  export default asset;
}
